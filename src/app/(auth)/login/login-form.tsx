"use client";

import { useActionState } from "react";
import { loginWithCredentials, loginWithGoogle } from "./actions";
import {
  AuthLink,
  authButtonClass,
  authFieldClass,
  authLabelClass,
  authSecondaryClass,
} from "@/components/auth-frame";
import { SmoothInput } from "@/components/ui comp/skiper106";

function GoogleMark() {
  return (
    <svg viewBox="0 0 18 18" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}

export function GoogleOption({ callbackUrl }: { callbackUrl: string }) {
  return (
    <>
      <form action={loginWithGoogle}>
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <button type="submit" className={authSecondaryClass}>
          <GoogleMark />
          Continue with Google
        </button>
      </form>
      <p className="flex items-center gap-3 text-sm text-white/75 before:h-px before:flex-1 before:bg-white/20 after:h-px after:flex-1 after:bg-white/20">
        or use email
      </p>
    </>
  );
}

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState(loginWithCredentials, null);

  return (
    <div className="mt-6 flex flex-col gap-4">
      <GoogleOption callbackUrl={callbackUrl} />
      <form action={action} className="auth-credentials pt-5 [&_input]:h-12">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <div className="flex flex-col gap-2">
          <label className={authLabelClass} htmlFor="email">
            Email address
          </label>
          <SmoothInput
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            aria-invalid={state?.error ? true : undefined}
            caretClassName="bg-white"
            className={authFieldClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className={authLabelClass} htmlFor="password">
            Password
          </label>
          <SmoothInput
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            aria-invalid={state?.error ? true : undefined}
            aria-describedby={state?.error ? "login-error" : undefined}
            caretClassName="bg-white"
            className={authFieldClass}
          />
        </div>
        {state?.error ? (
          <p id="login-error" role="alert" className="text-base text-white">
            {state.error}
          </p>
        ) : null}
        <button type="submit" disabled={pending} className={authButtonClass}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="text-center text-sm leading-6 text-white/80">
        New to Signal?{" "}
        <AuthLink href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}>Create an account</AuthLink>
      </p>
    </div>
  );
}
