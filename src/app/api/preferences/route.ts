import { NextRequest, NextResponse } from "next/server";
import type { AuthError } from "@supabase/auth-js";
import type { PostgrestError } from "@supabase/supabase-js";
import { z } from "zod";
import { auth } from "@/auth";
import { getSupabase } from "@/lib/supabase";
import { getUserPreferences, type UserPreferences } from "@/lib/app-data";

function databasePreferenceFailure(error: PostgrestError) {
  const message =
    error.code === "PGRST205"
      ? "Apply supabase/migrations/0003_user_preferences.sql before saving preferences."
      : error.message;
  return NextResponse.json({ error: message }, { status: 500 });
}

function authPreferenceFailure(error: AuthError) {
  return NextResponse.json({ error: error.message }, { status: 500 });
}

export const runtime = "nodejs";

const preferencePatch = z
  .object({
    theme: z.enum(["light", "dark", "system"]).optional(),
    defaultThinkingLevel: z.enum(["low", "medium", "high"]).optional(),
    notifyAgentCompletion: z.boolean().optional(),
    notifyApprovalNeeded: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0);

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    preferences: await getUserPreferences(session.user.id),
  });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = preferencePatch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid preferences." }, { status: 400 });
  }

  const patch = parsed.data;
  const row: Record<string, unknown> = {
    user_id: session.user.id,
    updated_at: new Date().toISOString(),
  };
  if (patch.theme) row.theme = patch.theme;
  if (patch.defaultThinkingLevel) {
    row.default_thinking_level = patch.defaultThinkingLevel;
  }
  if (patch.notifyAgentCompletion !== undefined) {
    row.notify_agent_completion = patch.notifyAgentCompletion;
  }
  if (patch.notifyApprovalNeeded !== undefined) {
    row.notify_approval_needed = patch.notifyApprovalNeeded;
  }

  const supabase = await getSupabase();
  await supabase.from("users").upsert(
    { id: session.user.id, email: session.user.email, name: session.user.name },
    { onConflict: "id" },
  );
  const { error: dbError } = await supabase
    .from("user_preferences")
    .upsert(row, { onConflict: "user_id" });

  if (dbError?.code === "23503") {
    const current = await getUserPreferences(session.user.id);
    const saved: UserPreferences = {
      ...current,
      ...(patch.theme ? { theme: patch.theme } : {}),
      ...(patch.defaultThinkingLevel ? { defaultThinkingLevel: patch.defaultThinkingLevel } : {}),
      ...(patch.notifyAgentCompletion !== undefined
        ? { notifyAgentCompletion: patch.notifyAgentCompletion }
        : {}),
      ...(patch.notifyApprovalNeeded !== undefined
        ? { notifyApprovalNeeded: patch.notifyApprovalNeeded }
        : {}),
    };
    const { error: authError } = await supabase.auth.updateUser({
      data: { signal_preferences: saved },
    });
    if (authError) return authPreferenceFailure(authError);
    return NextResponse.json({ preferences: saved });
  }

  if (dbError) return databasePreferenceFailure(dbError);

  return NextResponse.json({
    preferences: await getUserPreferences(session.user.id),
  });
}
