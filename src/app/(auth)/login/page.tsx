import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { safeCallbackUrl } from "@/lib/callback-url";
import {
  AuthDots,
  AuthPanel,
  AuthLead,
  AuthTitle,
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
        <AuthPanel step={2}>
          <AuthTitle>Connect Gmail.</AuthTitle>
          <AuthLead>
            Choose the Google account you want to use with Signal.
          </AuthLead>
          <AuthDots
            items={[
              "Review the permissions on Google’s consent screen.",
              "You can revoke access in your Google Account at any time.",
            ]}
          />
          <ConnectGmail error={error ? (CONNECT_ERRORS[error] ?? error) : undefined} />
        </AuthPanel>
      );
    }

    return (
      <AuthPanel step={1}>
        <AuthTitle>Meet Signal.</AuthTitle>
        <AuthLead>
          Ask about your inbox in plain English.
        </AuthLead>
        <AuthDots
          items={[
            "Summarize unread messages.",
            "Draft a reply for review.",
            "Find threads, files, and dates.",
          ]}
        />
        <Link href="/login?step=onboard&panel=connect" className={`${authButtonClass} mt-8`}>
          Continue
        </Link>
      </AuthPanel>
    );
  }

  if (session && step === "persona") {
    if (panel === "done") {
      return (
        <AuthPanel step={4}>
          <AuthTitle>You&apos;re all set.</AuthTitle>
          <AuthLead>Gmail is connected. Ask Signal anything about your inbox.</AuthLead>
          <Link href="/chat" className={`${authButtonClass} mt-8`}>
            Open Signal
          </Link>
        </AuthPanel>
      );
    }

    return (
      <AuthPanel step={3}>
        <AuthTitle>Your writing style.</AuthTitle>
        <AuthLead>
          Signal checks your sent mail for examples of how you write.
        </AuthLead>
        <PersonaStep />
      </AuthPanel>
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
