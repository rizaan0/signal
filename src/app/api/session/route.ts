import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export async function GET() {
  try {
    const { data } = await (await getSupabase()).auth.getUser();
    return NextResponse.json({ signedIn: Boolean(data.user) });
  } catch {
    return NextResponse.json({ signedIn: false });
  }
}
