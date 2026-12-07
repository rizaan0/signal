"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginWithCredentials, loginWithGoogle } from "./actions";
import { authButtonClass } from "@/components/auth-frame";

const fieldClass =
  "h-11 w-full rounded-full border border-[#e6e6ea] bg-white px-4 text-sm text-[#1a1a1a] outline-none placeholder:text-[#b0b0b6] focus:border-[#9dceff]";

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

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState(loginWithCredentials, null);

  return (
    <div className="mt-8 flex flex-col gap-3">
      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <label className="sr-only" htmlFor="email">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email address"
          className={fieldClass}
        />
        <label className="sr-only" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Password"
          className={fieldClass}
        />
        {state?.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
        <button type="submit" disabled={pending} className={authButtonClass}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="text-center text-xs text-[#9a9aa1]">or</p>

      <form action={loginWithGoogle}>
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <button
          type="submit"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#e6e6ea] bg-white text-sm text-[#3a3a3a]"
        >
          <GoogleMark />
          Continue with Google
        </button>
      </form>

      <p className="mt-3 text-center text-[13px] text-[#8a8a92]">
        Don&apos;t have an account?{" "}
        <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-[#1a8ef2]">
          Sign up
        </Link>
      </p>
    </div>
  );
}
