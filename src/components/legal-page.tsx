import type { ReactNode } from "react";
import Link from "next/link";
import { LegalLinks } from "@/components/legal-links";
import { GlassButton } from "@/components/ui/glass-button";

export function LegalPage({
  title,
  omit,
  children,
}: {
  title: string;
  omit: "privacy" | "terms";
  children: ReactNode;
}) {
  return (
    <main className="on-white-surface min-h-dvh bg-white font-[family-name:var(--font-nav)]">
      <article className="account-surface mx-auto max-w-2xl px-5 py-8 sm:px-8 sm:py-14">
        <GlassButton asChild size="sm">
          <Link href="/chat">Back to chat</Link>
        </GlassButton>
        <h1 className="workspace-title mt-8 mb-2">{title}</h1>
        <p className="mb-8 text-[13px] leading-5 text-secondary">Last updated December 17, 2026</p>
        {children}
        <div className="mt-10">
          <LegalLinks omit={omit} />
        </div>
      </article>
    </main>
  );
}
