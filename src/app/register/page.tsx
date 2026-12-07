import { readFile } from "fs/promises";
import { join } from "path";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { safeCallbackUrl } from "@/lib/callback-url";
import { isUsersTableReady } from "@/lib/supabase";
import { AuthFrame, AuthTitle, AuthWordmark } from "@/components/auth-frame";
import { RegisterForm } from "./register-form";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  let session = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }
  const { callbackUrl } = await searchParams;
  const next = safeCallbackUrl(callbackUrl);

  if (session) {
    redirect(next);
  }

  let tablesReady = false;
  try {
    tablesReady = await isUsersTableReady();
  } catch {
    tablesReady = false;
  }

  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  let projectRef = "";
  try {
    projectRef = new URL(supabaseUrl).hostname.split(".")[0] ?? "";
  } catch {
    projectRef = "";
  }
  const setupSql = tablesReady
    ? ""
    : await readFile(join(process.cwd(), "supabase/setup.sql"), "utf8");

  return (
    <AuthFrame panel="autopilot">
      <AuthWordmark />
      <AuthTitle>Create your account.</AuthTitle>
      <p className="mt-3 text-[13px] text-[#8d8d8d]">Start with Google or email and password.</p>
      <RegisterForm
        callbackUrl={next}
        tablesReady={tablesReady}
        setupSql={setupSql}
        sqlEditorUrl={
          projectRef
            ? `https://supabase.com/dashboard/project/${projectRef}/sql/new`
            : "https://supabase.com/dashboard"
        }
      />
      <p className="mt-4 text-center text-[13px] text-[#8a8a92]">
        Already have an account?{" "}
        <Link href={`/login?callbackUrl=${encodeURIComponent(next)}`} className="text-[#1a8ef2]">
          Sign in
        </Link>
      </p>
    </AuthFrame>
  );
}
