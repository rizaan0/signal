import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseEnv } from "@/lib/supabase-env";

export async function getSupabase(): Promise<SupabaseClient> {
  const cookieStore = await cookies();
  const { url, key } = supabaseEnv();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components cannot set cookies. The proxy refreshes the session.
        }
      },
    },
  });
}

export async function isUsersTableReady(): Promise<boolean> {
  try {
    const { error } = await (await getSupabase()).from("users").select("id").limit(1);
    if (!error) return true;
    // The table is there. The publishable key is not allowed to read rows.
    if (error.code === "42501" || /permission denied/i.test(error.message)) return true;
    return false;
  } catch {
    return false;
  }
}
