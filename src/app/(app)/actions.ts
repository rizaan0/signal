"use server";

import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export async function logOut() {
  const supabase = await getSupabase();
  await supabase.auth.signOut();
  redirect("/");
}
