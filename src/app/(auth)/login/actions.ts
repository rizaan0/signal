"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { safeCallbackUrl } from "@/lib/callback-url";
import { getSupabase } from "@/lib/supabase";
import { personaSchema, type Persona } from "@/lib/persona";

export async function savePersona(preferences: Persona) {
  const persona = personaSchema.parse(preferences);
  const supabase = await getSupabase();
  const { error } = await supabase.auth.updateUser({ data: { signal_persona: persona } });
  return !error;
}

async function origin() {
  const headerStore = await headers();
  return headerStore.get("origin") ?? `http://${headerStore.get("host") ?? "localhost:3000"}`;
}

export async function loginWithCredentials(
  _prev: { error?: string } | null,
  formData: FormData,
) {
  const callbackUrl = safeCallbackUrl(formData.get("callbackUrl"));
  const supabase = await getSupabase();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (error) {
    return { error: "That email or password does not match. Check both and try again." };
  }

  redirect(callbackUrl);
}

export async function loginWithGoogle(formData: FormData) {
  const callbackUrl = safeCallbackUrl(formData.get("callbackUrl"));
  const supabase = await getSupabase();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent(callbackUrl)}`,
    },
  });

  if (error || !data.url) {
    const message = error?.message ?? "Google sign-in failed";
    redirect(`/login?error=${encodeURIComponent(message)}`);
  }

  redirect(data.url);
}
