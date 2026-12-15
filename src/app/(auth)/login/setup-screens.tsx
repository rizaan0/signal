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
      <button type="button" onClick={handleConnect} disabled={loading} className={`${authButtonClass} mt-8`}>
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
      <p role="status" className="mt-6 border-s border-white/40 ps-4 text-sm leading-6 text-white/85">
        {failed ? "Persona setup is unavailable. You can continue without it." : "Checking sent mail…"}
      </p>
      <Link href="/login?step=persona&panel=done" className={`${authButtonClass} mt-8`}>
        Continue
      </Link>
    </>
  );
}
