import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { safeCallbackUrl } from "@/lib/callback-url";
import { AuthPanel, AuthTitle } from "@/components/auth-frame";
import { LoginForm } from "./login-form";
import { ConnectGmail, PersonaStep } from "./setup-screens";

const CONNECT_ERRORS: Record<string, string> = {
  access_denied: "Google access was declined. Connect Gmail to continue.",
  invalid_state: "That connect link expired. Try Connect Gmail again.",
  no_email: "Google didn't return an email for that account.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; step?: string; panel?: string; error?: string }>;
}) {
  let session = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }
  const { callbackUrl, step, error } = await searchParams;
  const next = safeCallbackUrl(callbackUrl);

  if (session && step === "onboard") {
    return (
      <div className="persona-setup">
        <AuthTitle>Meet Signal.</AuthTitle>
        <div className="persona-body">
          <p className="mt-3 text-base leading-6 text-balance text-white/80">
            Draft replies that sound like you.
          </p>
          <div aria-hidden className="flex flex-1 items-center justify-center gap-5 py-8">
            <svg viewBox="0 0 48 36" className="w-11" fill="currentColor">
              <path d="M0 32V5a5 5 0 0 1 8-4l16 12L40 1a5 5 0 0 1 8 4v27a4 4 0 0 1-4 4h-6V15L24 25 10 15v21H4a4 4 0 0 1-4-4Z" />
            </svg>
            <span className="h-px w-20 bg-linear-to-r from-white/20 via-white/80 to-white/20" />
            <svg viewBox="0 0 680 829" className="h-12" fill="currentColor">
              <path d="M302 0L680 224L680 668L402 829L402 394L18 165Z" />
              <path d="M277 468L277 803L0 635Z" />
            </svg>
          </div>
          <p className="mx-auto mb-6 max-w-[38ch] text-center text-sm leading-6 text-balance text-white/80">
            Signal learns your style from short previews of up to eight emails you’ve sent.
          </p>
          <ConnectGmail error={error ? (CONNECT_ERRORS[error] ?? error) : undefined} />
          <Link href="/chat" className="mt-4 text-center text-sm leading-6 text-white/80 underline underline-offset-4 hover:text-white">
            Continue without Gmail
          </Link>
        </div>
      </div>
    );
  }

  if (session && step === "persona") {
    return (
      <div className="persona-setup">
        <AuthTitle>Meet Signal.</AuthTitle>
        <PersonaStep denied={error === "access_denied"} />
      </div>
    );
  }

  if (session) {
    redirect(next);
  }

  return (
    <AuthPanel>
      <AuthTitle>Welcome back.</AuthTitle>
      {error ? (
        <p role="alert" className="mt-4 text-base text-white">
          {error === "auth" ? "Google sign-in did not finish. Try again." : error}
        </p>
      ) : null}
      <LoginForm callbackUrl={next} />
    </AuthPanel>
  );
}
