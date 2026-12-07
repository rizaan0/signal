"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authButtonClass } from "@/components/auth-frame";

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
      <button type="button" onClick={handleConnect} disabled={loading} className={`${authButtonClass} mt-6`}>
        <span className="text-[15px] font-semibold">G</span>
        {loading ? "Redirecting…" : "Connect Gmail"}
      </button>
      {message ? <p className="mt-3 text-sm text-red-600">{message}</p> : null}
    </>
  );
}

export function PersonaStep() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function readSentMail() {
      try {
        const res = await fetch(
          `/api/gmail/messages?q=${encodeURIComponent("in:sent")}&max=8`,
        );
        if (!res.ok) throw new Error("unavailable");
        await res.json();
      } catch {
        // Persona generation is not wired up; the screen explains that.
      }
      if (!cancelled) setFailed(true);
    }
    void readSentMail();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      {failed ? (
        <p className="mt-6 max-w-[280px] text-[13px] leading-5 text-[#8a8a92]">
          Couldn&apos;t generate persona right now. You can do this later from Settings.
        </p>
      ) : null}
      <Link href="/login?step=persona&panel=done" className={`${authButtonClass} mt-6`}>
        Continue anyway
      </Link>
    </>
  );
}
