"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { safeCallbackUrl } from "@/lib/callback-url";
import { getSupabase } from "@/lib/supabase";

const registerSchema = z.object({
  name: z.string().trim().max(80).optional(),
  email: z.string().email("Enter an email address like you@example.com."),
  password: z.string().min(8, "Choose a password with at least 8 characters."),
});

export async function registerWithCredentials(
  _prev: { error?: string } | null,
  formData: FormData,
) {
  const parsed = registerSchema.safeParse({
    name: formData.get("name") || undefined,
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the fields and try again." };
  }

  const supabase = await getSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: parsed.data.name ? { name: parsed.data.name, full_name: parsed.data.name } : undefined,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (!data.session) {
    return { error: "Check your email to confirm the account, then sign in." };
  }

  redirect(safeCallbackUrl(formData.get("callbackUrl")));
}
