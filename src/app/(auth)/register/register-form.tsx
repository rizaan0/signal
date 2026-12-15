"use client";

import { useActionState } from "react";
import { GoogleOption } from "../login/login-form";
import { registerWithCredentials } from "./actions";
import { authButtonClass, authFieldClass, authLabelClass } from "@/components/auth-frame";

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
  const [state, action, pending] = useActionState(registerWithCredentials, null);

  return (
    <div className="mt-6 flex flex-col gap-4">
      {!tablesReady ? (
        <div className="rounded-[2px] border border-white/25 bg-white/10 p-4 text-base text-white">
          <p className="font-medium">Database tables are not created yet.</p>
          <p className="mt-2 leading-normal text-white/75">
            Open the{" "}
            <a
              href={sqlEditorUrl}
              target="_blank"
              rel="noreferrer"
              className="text-white underline underline-offset-4 [text-decoration-thickness:from-font] [text-underline-position:from-font]"
            >
              Supabase SQL editor
            </a>
            , paste the SQL below, select Run, then create your account.
          </p>
          <textarea
            readOnly
            value={setupSql}
            aria-label="Database setup SQL"
            className="mt-3 h-40 w-full rounded-[2px] border border-white/20 bg-black/40 p-3 font-mono text-[13px] leading-normal text-white"
          />
        </div>
      ) : null}
      <GoogleOption callbackUrl={callbackUrl} />
      <form action={action} className="auth-credentials">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        <div className="flex flex-col gap-2">
          <label className={authLabelClass} htmlFor="name">
            Name <span className="text-white/65">(optional)</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Ada Lovelace"
            className={authFieldClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className={authLabelClass} htmlFor="register-email">
            Email address
          </label>
          <input
            id="register-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            aria-invalid={state?.error ? true : undefined}
            className={authFieldClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className={authLabelClass} htmlFor="register-password">
            Password
          </label>
          <input
            id="register-password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            aria-invalid={state?.error ? true : undefined}
            aria-describedby={state?.error ? "register-error" : undefined}
            className={authFieldClass}
          />
        </div>
        {state?.error ? (
          <p id="register-error" role="alert" className="text-base text-white">
            {state.error}
          </p>
        ) : null}
        <button type="submit" disabled={pending} className={authButtonClass}>
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>
    </div>
  );
}
