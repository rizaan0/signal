import { readFile } from "fs/promises";
import { join } from "path";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { safeCallbackUrl } from "@/lib/callback-url";
import { isUsersTableReady } from "@/lib/supabase";
import { AuthPanel, AuthLink, AuthTitle } from "@/components/auth-frame";
import { DatabaseSetup, RegisterForm } from "./register-form";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const next = safeCallbackUrl(callbackUrl);

  return (
    <AuthPanel>
      <AuthTitle>Create account.</AuthTitle>
      <Suspense fallback={null}>
        <RegisterBody next={next} />
      </Suspense>
      <RegisterForm callbackUrl={next} tablesReady setupSql="" sqlEditorUrl="" />
      <p className="mt-4 text-center text-sm leading-6 text-white/80">
        Already have an account?{" "}
        <AuthLink href={`/login?callbackUrl=${encodeURIComponent(next)}`}>Sign in</AuthLink>
      </p>
    </AuthPanel>
  );
}

async function RegisterBody({ next }: { next: string }) {
  let session = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }
  if (session) redirect(next);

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

  if (tablesReady) return null;

  const sqlEditorUrl = projectRef
    ? `https://supabase.com/dashboard/project/${projectRef}/sql/new`
    : "https://supabase.com/dashboard";

  return <DatabaseSetup setupSql={setupSql} sqlEditorUrl={sqlEditorUrl} />;
}
