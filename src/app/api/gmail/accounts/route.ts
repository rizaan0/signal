import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { listConnectedGmail } from "@/lib/gmail";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const accounts = await listConnectedGmail(session.user.id);
  return NextResponse.json({ accounts });
}
