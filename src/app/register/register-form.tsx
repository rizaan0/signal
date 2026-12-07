"use client";

import { useActionState } from "react";
import { loginWithGoogle } from "../login/actions";
import { registerWithCredentials } from "./actions";
import { authButtonClass } from "@/components/auth-frame";

const fieldClass =
  "h-11 w-full rounded-full border border-[#e6e6ea] bg-white px-4 text-sm text-[#1a1a1a] outline-none placeholder:text-[#b0b0b6] focus:border-[#9dceff]";

export function RegisterForm({
  callbackUrl,
  tablesReady,
  setupSql,
  sqlEditorUrl,
}: {
  callbackUrl: string;
  tablesReady: boolean;
  setupSql: string;
  sqlEditorUrl: string;
}) {
  const [state, action, pending] = useActionState(
    registerWithCredentials,
    null,
  );

  return (
    <div className="mt-8 flex w-full flex-col gap-3">
      {!tablesReady ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-100">
          <p className="font-medium">Database tables are not created yet.</p>
          <p className="mt-2">
            Open the{" "}
            <a
              href={sqlEditorUrl}
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Supabase SQL editor
            </a>
            , paste the SQL below, click Run, then create your account.
          </p>
          <textarea
            readOnly
            value={setupSql}
            className="mt-3 h-40 w-full rounded-lg border border-amber-200 bg-white p-2 font-mono text-xs text-zinc-800 dark:border-amber-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>
      ) : null}
      <form action={loginWithGoogle}>
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <button
          type="submit"
          className="flex h-11 w-full items-center justify-center rounded-full border border-[#e6e6ea] bg-white text-sm text-[#3a3a3a]"
        >
          Continue with Google
        </button>
      </form>

      <p className="text-center text-xs text-[#9a9aa1]">or</p>

      <form action={action} className="flex flex-col gap-3">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <label className="sr-only" htmlFor="name">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Name"
          className={fieldClass}
        />
        <label className="sr-only" htmlFor="register-email">
          Email
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email address"
          className={fieldClass}
        />
        <label className="sr-only" htmlFor="register-password">
          Password
        </label>
        <input
          id="register-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Password"
          className={fieldClass}
        />
        {state?.error ? (
          <p className="text-sm text-red-600">{state.error}</p>
        ) : null}
        <button type="submit" disabled={pending} className={authButtonClass}>
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>
    </div>
  );
}
