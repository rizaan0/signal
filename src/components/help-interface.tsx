"use client";

import Link from "next/link";
import { GlassButton } from "@/components/ui/glass-button";
import { PrivacyDisclosure } from "@/components/privacy-policy";

const EXAMPLES = [
  "Summarize unread emails from this week.",
  "Find the latest invoice from Acme.",
  "What’s on my calendar this week?",
  "Draft a reply to the latest email from Jordan.",
];

export function HelpInterface({
  embedded = false,
  onOpenAccount,
}: {
  embedded?: boolean;
  onOpenAccount?: () => void;
}) {
  return (
    <section className={embedded ? "p-5 sm:p-8" : "workspace-page"}>
      <h1 className="workspace-title mb-6 pe-12">Help</h1>

      <div className="space-y-6">
        <article>
          <h2 className="section-title">What can I ask Signal?</h2>
          <p className="section-description">
            Include a sender, date or topic to narrow your search.
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {EXAMPLES.map((example) => (
              <li key={example} className="rounded-xl bg-surface px-4 py-3 text-sm">
                {example}
              </li>
            ))}
          </ul>
        </article>

        <article>
          <h2 className="section-title">When do I need to confirm?</h2>
          <p className="section-description">
            Signal can search Gmail and Calendar right away. Review the proposed changes before
            you confirm a reply, send a message or update an event.
          </p>
        </article>

        <article>
          <h2 className="section-title">How do I manage my data?</h2>
          <p className="section-description">
            Open Account to disconnect Gmail or delete your chat history.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {onOpenAccount ? (
              <GlassButton size="sm" onClick={onOpenAccount}>Open Account</GlassButton>
            ) : (
              <GlassButton asChild size="sm"><Link href="/settings">Open Account</Link></GlassButton>
            )}
            <PrivacyDisclosure />
          </div>
        </article>
      </div>
    </section>
  );
}
