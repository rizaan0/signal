import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { personaSchema, type Persona } from "@/lib/persona";

export type AppSession = {
  persona?: Persona;
  user: {
    id: string;
    email: string | null;
    name: string | null;
    image: string | null;
  };
};

function metaString(user: User, key: string): string | null {
  const value = user.user_metadata?.[key];
  return typeof value === "string" && value.trim() ? value : null;
}

async function ensureAppUser(user: User) {
  const supabase = await getSupabase();
  const row = {
    id: user.id,
    email: user.email,
    name: metaString(user, "full_name") ?? metaString(user, "name"),
    image: metaString(user, "avatar_url") ?? metaString(user, "picture"),
  };
  const { error } = await supabase.from("users").upsert(row, { onConflict: "id" });
  if (error?.code === "23505" && user.email) {
    await supabase.from("users").update({ id: user.id }).eq("email", user.email);
  }
}

export async function auth(): Promise<AppSession | null> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.auth.getUser();
  const user = data.user;
  if (error || !user) return null;

  await ensureAppUser(user);

  return {
    persona: personaSchema.safeParse(user.user_metadata?.signal_persona).data,
    user: {
      id: user.id,
      email: user.email ?? null,
      name: metaString(user, "full_name") ?? metaString(user, "name"),
      image: metaString(user, "avatar_url") ?? metaString(user, "picture"),
    },
  };
}
