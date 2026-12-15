"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CircleAlert, LoaderCircle, Mail, ScanText, PenLine, UserRound } from "lucide-react";
import Link from "next/link";
import { authButtonClass } from "@/components/auth-frame";
import { estimatePersona } from "@/lib/persona";
import { savePersona } from "./actions";

export function ConnectGmail({ error }: { error?: string }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(error ?? "");

  async function handleConnect() {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/gmail/connect", { method: "POST" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as { error?: string }).error ?? "Failed to connect");
      }
      const { url } = (await res.json()) as { url: string };
      window.location.href = url;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <>
      <button type="button" onClick={handleConnect} disabled={loading} className={authButtonClass}>
        {loading ? "Redirecting…" : "Connect Gmail"}
      </button>
      {message ? (
        <p role="alert" className="mt-4 text-base text-white">
          {message}
        </p>
      ) : null}
    </>
  );
}

const steps = [
  { label: "Check Gmail access", icon: Mail },
  { label: "Find sent emails", icon: ScanText },
  { label: "Identify your writing style", icon: PenLine },
  { label: "Save your persona", icon: UserRound },
];

export function PersonaStep({ denied }: { denied: boolean }) {
  const router = useRouter();
  const panel = useRef<HTMLDivElement>(null);
  const [completed, setCompleted] = useState(0);
  const [failure, setFailure] = useState(denied ? "Gmail access was declined." : "");

  useEffect(() => {
    if (denied) return;
    const controller = new AbortController();
    const { signal } = controller;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: number;
    const pause = (ms: number) => new Promise<void>((resolve) => {
      timer = window.setTimeout(resolve, reduce ? 0 : ms);
    });
    async function setup() {
      await Promise.allSettled((panel.current?.getAnimations() ?? []).map((a) => a.finished));
      if (signal.aborted) return;
      try {
        const res = await fetch("/api/gmail/messages?q=in%3Asent&max=8", {
          signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
        });
        if (!res.ok) throw new Error();
        const { messages }: { messages: { snippet?: string }[] } = await res.json();
        if (signal.aborted) return;
        setCompleted(1);
        await pause(750);
        if (signal.aborted) return;
        const previews = messages.map((message) => message.snippet ?? "").filter(Boolean);
        if (!previews.length) return setFailure("No sent email previews were available.");
        setCompleted(2);
        await pause(750);
        if (signal.aborted) return;
        const persona = estimatePersona(previews);
        if (!persona) return setFailure("There wasn’t enough sent mail to estimate your style.");
        setCompleted(3);
        const [saved] = await Promise.all([savePersona(persona), pause(750)]);
        if (signal.aborted) return;
        if (!saved) return setFailure("Your writing preferences couldn’t be saved.");
        setCompleted(4);
        router.prefetch("/chat");
        await pause(1100);
        if (!signal.aborted) router.replace("/chat");
      } catch {
        if (!signal.aborted) setFailure("Setup was interrupted. Try again or continue to chat.");
      }
    }
    void setup();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [denied, router]);

  const ready = completed === steps.length;
  return (
    <div ref={panel} className="persona-body">
      <p className="mt-3 text-base leading-6 text-white/80">Draft replies that sound like you.</p>
      <ol className="my-4 flex flex-1 flex-col justify-evenly">
        {steps.map(({ label, icon: Icon }, index) => {
          const current = completed === index;
          const done = completed > index;
          const Status = done ? Check : failure ? CircleAlert : LoaderCircle;
          return (
            <li key={label} className={`flex min-h-12 items-center gap-3 py-1 ${done || current ? "text-white" : "text-white/60"}`}>
              <Icon aria-hidden size={20} strokeWidth={1.5} className="shrink-0" />
              <span className="flex-1">{label}</span>
              {done || current ? (
                <span key={done ? "done" : failure || "working"} className="persona-status flex items-center gap-1.5 text-[13px]">
                  <Status aria-hidden size={16} className={current && !failure ? "motion-safe:animate-spin" : ""} />
                  {done ? "Done" : failure ? "Stopped" : "Working"}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
      <div role="status" className="text-center text-sm leading-6 text-balance text-white/85">
        {failure ? `Your persona couldn’t be created. ${failure}` : ready
          ? "Your persona is ready. Opening chat…"
          : `${completed} of ${steps.length} steps complete`}
      </div>
      {failure ? (
        <div className="mt-4 flex flex-col gap-4">
          <Link href="/chat" replace className={authButtonClass}>Skip and open chat</Link>
          <Link href="/login?step=onboard" replace className="text-center text-sm leading-6 text-white/80 underline underline-offset-4 hover:text-white">
            Try again with Gmail
          </Link>
        </div>
      ) : null}
    </div>
  );
}
