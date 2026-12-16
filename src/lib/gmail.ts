import "server-only";
import { google } from "googleapis";
import { getSupabase } from "@/lib/supabase";
import { encryptToken, decryptToken } from "@/lib/token-crypto";

// ─── Error type ───────────────────────────────────────────────────────────────

export class GmailError extends Error {
  constructor(
    public code: "no_account" | "revoked" | "quota" | "api_error",
    message: string,
  ) {
    super(message);
    this.name = "GmailError";
  }
}

// ─── Internal types ───────────────────────────────────────────────────────────

export type GmailAccountRow = {
  id: string;
  user_id: string;
  email: string;
  access_token: string | null;
  refresh_token: string | null;
  expires_at: string | null;
  is_primary: boolean;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function clientId() {
  return process.env.GOOGLE_CLIENT_ID ?? "";
}
function clientSecret() {
  return process.env.GOOGLE_CLIENT_SECRET ?? "";
}
export function gmailCallbackUrl() {
  const uri = process.env.GMAIL_REDIRECT_URI?.trim();
  if (!uri) {
    throw new Error(
      "GMAIL_REDIRECT_URI is not set. Set it to the Gmail OAuth callback URL.",
    );
  }
  return uri;
}

// ─── Connected Google auth (Gmail + Calendar share these tokens) ─────────────

type StoredGmail = {
  email?: string;
  access_token?: string | null;
  refresh_token?: string | null;
  expires_at?: string | null;
};

function storedGmail(value: unknown): StoredGmail | null {
  if (!value || typeof value !== "object") return null;
  const row = value as StoredGmail;
  return typeof row.email === "string" && row.email ? row : null;
}

async function readStoredGmail(db: Awaited<ReturnType<typeof getSupabase>>, userId: string) {
  const { data } = await db.auth.getUser();
  if (!data.user || data.user.id !== userId) return null;
  return storedGmail(data.user.user_metadata?.signal_gmail);
}

export async function listConnectedGmail(userId: string) {
  const db = (await getSupabase());
  const { data } = await db
    .from("gmail_accounts")
    .select("id, email, is_primary, created_at")
    .eq("user_id", userId)
    .order("is_primary", { ascending: false });
  if (data?.length) return data;

  const stored = await readStoredGmail(db, userId);
  if (!stored?.email) return [];
  return [
    {
      id: "metadata",
      email: stored.email,
      is_primary: true,
      created_at: new Date().toISOString(),
    },
  ];
}

export async function persistGmailConnection(input: {
  userId: string;
  email: string;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: string | null;
}) {
  const db = (await getSupabase());
  const stored = await readStoredGmail(db, input.userId);
  const refreshToken = input.refreshToken
    ? encryptToken(input.refreshToken)
    : stored?.refresh_token ?? null;
  const row = {
    user_id: input.userId,
    email: input.email,
    access_token: encryptToken(input.accessToken),
    refresh_token: refreshToken,
    expires_at: input.expiresAt,
    is_primary: true,
    updated_at: new Date().toISOString(),
  };

  await db.from("users").upsert(
    { id: input.userId, email: input.email },
    { onConflict: "id" },
  );
  const { error } = await db.from("gmail_accounts").upsert(row, { onConflict: "user_id,email" });
  if (!error) return;

  // The anon key cannot write gmail_accounts until the row-level policy exists.
  const { error: metaError } = await db.auth.updateUser({
    data: {
      signal_gmail: {
        email: input.email,
        access_token: row.access_token,
        refresh_token: row.refresh_token,
        expires_at: input.expiresAt,
      },
    },
  });
  if (metaError) throw new Error(error.message);
}

export async function getConnectedGoogleAuth(userId: string, accountEmail?: string) {
  const db = (await getSupabase());

  let q = db
    .from("gmail_accounts")
    .select("id, user_id, email, access_token, refresh_token, expires_at, is_primary")
    .eq("user_id", userId);

  if (accountEmail) q = q.eq("email", accountEmail);
  else q = q.eq("is_primary", true);

  const { data, error } = await q.maybeSingle();
  if (error) throw error;

  const stored = data ? null : await readStoredGmail(db, userId);
  const account = (data ??
    (stored?.email && (!accountEmail || stored.email === accountEmail)
      ? {
          id: "metadata",
          user_id: userId,
          email: stored.email,
          access_token: stored.access_token ?? null,
          refresh_token: stored.refresh_token ?? null,
          expires_at: stored.expires_at ?? null,
          is_primary: true,
        }
      : null)) as GmailAccountRow | null;
  if (!account)
    throw new GmailError("no_account", "No Gmail account connected. Complete onboarding first.");
  const accessToken = decryptToken(account.access_token);
  const refreshToken = decryptToken(account.refresh_token);

  const oauth2 = new google.auth.OAuth2(
    clientId(),
    clientSecret(),
    gmailCallbackUrl(),
  );
  oauth2.setCredentials({
    access_token: accessToken ?? undefined,
    refresh_token: refreshToken ?? undefined,
  });

  // Refresh proactively if within 5 min of expiry
  if (account.expires_at) {
    const expiresAt = new Date(account.expires_at).getTime();
    if (Date.now() > expiresAt - 5 * 60 * 1000) {
      const { credentials } = await oauth2.refreshAccessToken();
      oauth2.setCredentials(credentials);
      const nextToken = encryptToken(credentials.access_token ?? null);
      const nextExpiry = credentials.expiry_date
        ? new Date(credentials.expiry_date).toISOString()
        : null;
      if (account.id === "metadata") {
        await db.auth.updateUser({
          data: {
            signal_gmail: {
              email: account.email,
              access_token: nextToken,
              refresh_token: account.refresh_token,
              expires_at: nextExpiry,
            },
          },
        });
      } else {
        await db
          .from("gmail_accounts")
          .update({
            access_token: nextToken,
            expires_at: nextExpiry,
            updated_at: new Date().toISOString(),
          })
          .eq("id", account.id);
      }
    }
  }

  return { oauth2, account };
}

export async function getGmailClient(userId: string, accountEmail?: string) {
  const { oauth2, account } = await getConnectedGoogleAuth(userId, accountEmail);
  return { client: google.gmail({ version: "v1", auth: oauth2 }), account };
}

export async function getCalendarClient(userId: string, accountEmail?: string) {
  const { oauth2, account } = await getConnectedGoogleAuth(userId, accountEmail);
  return { client: google.calendar({ version: "v3", auth: oauth2 }), account };
}
