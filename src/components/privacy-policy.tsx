"use client";

import { useId, useState } from "react";
import { GlassButton } from "@/components/ui/glass-button";
import { ShieldIcon } from "@/components/icons";

const sections = [
  ["Gmail and Calendar", "When you connect Google, Signal can read messages and calendar events. Opening Inbox loads message text so Signal can create short headings. During setup, Signal can use sent mail previews to learn your writing style."],
  ["AI requests", "When you use chat, Signal sends your request and relevant results, such as email text or calendar details, to Google Gemini to generate a response."],
  ["What Signal stores", "Signal stores your name, email address, preferences, conversation history and the access tokens used to connect your Google account. If you set up a writing style, Signal saves those preferences with your profile."],
  ["Your choices", "In Account, open Privacy to delete your Signal conversations. This leaves your Gmail messages intact. Open Gmail in Account to disconnect an inbox."],
];

export function PrivacyPolicy() {
  return (
    <div className="max-w-[65ch] space-y-6">
      {sections.map(([title, text]) => (
        <section key={title}>
          <h2 className="section-title">{title}</h2>
          <p className="mt-2 text-base leading-6 text-pretty text-secondary">{text}</p>
        </section>
      ))}
      <a className="inline-block text-sm text-accent underline underline-offset-4" href="https://myaccount.google.com/connections">
        Review Signal access in your Google Account
      </a>
    </div>
  );
}

export function PrivacyDisclosure() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div>
      <GlassButton size="sm" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <ShieldIcon className="me-2 size-4" />
        {open ? "Hide privacy policy" : "Privacy policy"}
      </GlassButton>
      <div id={id} hidden={!open} className="mt-6">
        <PrivacyPolicy />
      </div>
    </div>
  );
}
