import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { safeCallbackUrl } from "@/lib/callback-url";
import {
  AuthDots,
  AuthFrame,
  AuthTitle,
  AuthWordmark,
  authButtonClass,
} from "@/components/auth-frame";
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
  const { callbackUrl, step, panel, error } = await searchParams;
  const next = safeCallbackUrl(callbackUrl);

  if (session && step === "onboard") {
    if (panel === "connect") {
      return (
        <AuthFrame panel="sky">
          <AuthWordmark />
          <AuthTitle>Connect your Gmail.</AuthTitle>
          <p className="mt-3 max-w-[300px] text-[13px] leading-5 text-[#8d8d8d]">
            Signal needs read access to your inbox to actually help. You stay in control — nothing
            sends without your approval.
          </p>
          <ConnectGmail error={error ? (CONNECT_ERRORS[error] ?? error) : undefined} />
          <AuthDots
            items={[
              "Read access only for now — no sending without your OK.",
              "Tokens stay encrypted in your Supabase project.",
              "You can revoke access any time from Google.",
            ]}
          />
        </AuthFrame>
      );
    }

    return (
      <AuthFrame panel="summarize">
        <AuthWordmark />
        <AuthTitle>Meet Signal.</AuthTitle>
        <p className="mt-3 max-w-[300px] text-[13px] leading-5 text-[#8d8d8d]">
          An assistant that lives on top of your inbox. Read, reply, organize, and find things — all
          in plain English.
        </p>
        <AuthDots
          items={[
            "Summarize unread mail in seconds.",
            "Draft and send replies you approve.",
            "Pull threads, files, and dates on demand.",
          ]}
        />
        <Link href="/login?step=onboard&panel=connect" className={`${authButtonClass} mt-7`}>
          Continue
        </Link>
      </AuthFrame>
    );
  }

  if (session && step === "persona") {
    if (panel === "done") {
      return (
        <AuthFrame panel="sky">
          <AuthWordmark />
          <div className="mt-8 flex h-10 w-10 items-center justify-center rounded-full bg-[#2f9cf5] text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path
                d="M5.5 12.5 9.5 16.5 18.5 7.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <AuthTitle className="mt-6">You&apos;re all set.</AuthTitle>
          <p className="mt-3 max-w-[260px] text-[13px] leading-5 text-[#8d8d8d]">
            Gmail is connected. Jump in and ask Signal anything about your inbox.
          </p>
          <Link href="/chat" className={`${authButtonClass} mt-7`}>
            Open Signal
          </Link>
        </AuthFrame>
      );
    }

    return (
      <AuthFrame panel="sky">
        <AuthWordmark />
        <AuthTitle>Learning your voice.</AuthTitle>
        <p className="mt-3 max-w-[300px] text-[13px] leading-5 text-[#8d8d8d]">
          Signal is reading your sent emails to understand how you write — so every email it drafts
          sounds like you, not a robot.
        </p>
        <PersonaStep />
      </AuthFrame>
    );
  }

  if (session) {
    redirect(next);
  }

  return (
    <AuthFrame panel="autopilot">
      <AuthWordmark />
      <AuthTitle>Welcome back.</AuthTitle>
      <p className="mt-3 text-[13px] text-[#8d8d8d]">Sign in to your Signal account.</p>
      {error ? (
        <p className="mt-3 text-sm text-red-600">
          {error === "auth" ? "Google sign-in did not finish. Try again." : error}
        </p>
      ) : null}
      <LoginForm callbackUrl={next} />
    </AuthFrame>
  );
}
