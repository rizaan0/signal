"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { ConversationSummary } from "@/lib/app-data";
import type { GmailMessage } from "@/components/mail-list";
import { ChevronDownIcon, HistoryIcon, MailIcon } from "@/components/icons";
import { WorkspaceSearch } from "@/components/workspace-search";
import { GlassButton } from "@/components/ui/glass-button";

export function CombinedSearch() {
  const [query, setQuery] = useState("");
  const [emails, setEmails] = useState<GmailMessage[]>([]);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [conversationError, setConversationError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function search(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    if (!value) {
      setFormError("Enter a sender, subject, or phrase to search.");
      inputRef.current?.focus();
      return;
    }
    setLoading(true);
    setFormError("");
    setEmailError("");
    setConversationError("");
    setSearched(true);

    try {
      const [emailResponse, conversationResponse] = await Promise.all([
        fetch(`/api/gmail/messages?q=${encodeURIComponent(value)}&max=20`),
        fetch(`/api/conversations?q=${encodeURIComponent(value)}`),
      ]);
      const emailBody = (emailResponse.ok ? await emailResponse.json() : {}) as {
        messages?: GmailMessage[];
        error?: string;
      };
      const conversationBody = (conversationResponse.ok ? await conversationResponse.json() : {}) as {
        conversations?: ConversationSummary[];
        error?: string;
      };
      if (emailResponse.ok) {
        setEmails(emailBody.messages ?? []);
      } else {
        setEmails([]);
        setEmailError(`${emailBody.error ?? "Unable to search Gmail."} Check your Gmail connection and try again.`);
      }
      if (conversationResponse.ok) {
        setConversations(conversationBody.conversations ?? []);
      } else {
        setConversations([]);
        setConversationError(
          `${conversationBody.error ?? "Unable to search conversations."} Check your connection and try again.`,
        );
      }
    } catch {
      setEmails([]);
      setConversations([]);
      setEmailError("Unable to search Gmail. Check your connection and try again.");
      setConversationError("Unable to search conversations. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <WorkspaceSearch
        label="Search Gmail and conversations"
        inputRef={inputRef}
        query={query}
        onChange={(value) => {
          setQuery(value);
          if (formError) setFormError("");
        }}
        onSubmit={search}
        loading={loading}
        error={formError}
      />
      <p aria-live="polite" className="sr-only">
        {loading
          ? "Searching Gmail and conversations."
          : searched
            ? `Search complete. ${emails.length} email results and ${conversations.length} conversation results.`
            : ""}
      </p>

      {!searched ? (
        <p className="mt-4 px-2 text-sm leading-6 text-secondary">
          Try a sender, a subject, or a phrase from a chat.
        </p>
      ) : loading ? (
        <p className="mt-6 text-sm text-secondary">Searching Gmail and conversations…</p>
      ) :
        !emailError &&
        !conversationError &&
        emails.length === 0 &&
        conversations.length === 0 ? (
        <div className="mt-8 px-4 py-6 text-center">
          <p className="font-medium">No results for “{query}”</p>
          <p className="mt-1 text-sm text-secondary">Try a sender, subject, or phrase from a chat.</p>
          <GlassButton
            type="button"
            onClick={() => {
              setQuery("");
              setSearched(false);
              inputRef.current?.focus();
            }}
            size="sm"
            radius="14px"
            wrapperClassName="mt-4"
          >
            Clear search
          </GlassButton>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-2">
          <section aria-labelledby="email-results">
            <div className="mb-3 flex items-center gap-2">
              <MailIcon className="size-4 text-secondary" />
              <h2 id="email-results" className="font-semibold">Email</h2>
              <span className="text-xs tabular-nums text-tertiary">{emails.length}</span>
            </div>
            <div className="border-t border-border-subtle">
              {emailError ? (
                <p role="alert" className="py-4 text-sm text-secondary">{emailError}</p>
              ) : emails.length === 0 ? (
                <p className="p-6 text-sm text-secondary">No matching Gmail messages.</p>
              ) : (
                emails.map((message) => (
                  <details key={message.id} className="group border-b border-border-subtle last:border-0">
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-surface-hover">
                      <span className="min-w-0 flex-1">
                        <span title={message.subject || "(no subject)"} className="block truncate text-sm font-medium">
                          {message.subject || "(no subject)"}
                        </span>
                        <span title={message.from} className="mt-1 block truncate text-xs text-secondary">{message.from}</span>
                      </span>
                      <ChevronDownIcon className="size-4 shrink-0 text-tertiary transition-transform duration-150 group-open:rotate-180" />
                    </summary>
                    <div className="bg-surface px-4 py-3 text-sm leading-6 text-secondary">
                      <p className="break-words font-medium text-primary">{message.subject || "(no subject)"}</p>
                      <p className="mt-2 break-words">{message.snippet}</p>
                    </div>
                  </details>
                ))
              )}
            </div>
          </section>

          <section aria-labelledby="conversation-results">
            <div className="mb-3 flex items-center gap-2">
              <HistoryIcon className="size-4 text-secondary" />
              <h2 id="conversation-results" className="font-semibold">Conversations</h2>
              <span className="text-xs tabular-nums text-tertiary">{conversations.length}</span>
            </div>
            <div className="border-t border-border-subtle">
              {conversationError ? (
                <p role="alert" className="py-4 text-sm text-secondary">{conversationError}</p>
              ) : conversations.length === 0 ? (
                <p className="p-6 text-sm text-secondary">No matching Signal conversations.</p>
              ) : (
                conversations.map((conversation) => (
                  <Link
                    key={conversation.id}
                    href={`/chat/${conversation.id}`}
                    className="block border-b border-border-subtle px-4 py-3 text-sm font-medium hover:bg-surface-hover last:border-0"
                  >
                    {conversation.title || "Untitled conversation"}
                  </Link>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
