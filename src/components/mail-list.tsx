"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ChevronDownIcon, InboxIcon } from "@/components/icons";
import { GlassButton } from "@/components/ui/glass-button";
import { SquircleSurface } from "@/components/ui comp/skiper63";
import { needsNoReply } from "@/lib/inbox-copy";

export type GmailAccount = {
  id: string;
  email: string;
  is_primary: boolean;
  created_at: string;
};

export type GmailMessage = {
  id: string;
  threadId: string;
  snippet: string;
  subject: string;
  from: string;
  date: string;
  labelIds: string[];
};

type InboxMessage = GmailMessage & { heading: string; sender: string };

type InboxStats = {
  messagesTotal: number;
  messagesUnread: number;
  threadsTotal: number;
  threadsUnread: number;
};

export function MailList() {
  const [accounts, setAccounts] = useState<GmailAccount[]>([]);
  const [account, setAccount] = useState("");
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [stats, setStats] = useState<InboxStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadInbox = useCallback(async (accountEmail?: string) => {
    setLoading(true);
    setError("");
    try {
      const suffix = accountEmail ? `?account=${encodeURIComponent(accountEmail)}` : "";
      const [messagesResponse, statsResponse] = await Promise.all([
        fetch(`/api/gmail/messages${suffix}`),
        fetch(`/api/gmail/stats${suffix}`),
      ]);
      if (!messagesResponse.ok || !statsResponse.ok) throw new Error("Unable to refresh your inbox.");
      const messagesBody = (await messagesResponse.json()) as {
        messages?: InboxMessage[];
      };
      const statsBody = (await statsResponse.json()) as InboxStats;
      setMessages(messagesBody.messages ?? []);
      setStats(statsBody);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Unable to load your inbox.";
      setError(`${message} Check your Gmail connection and try again.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function start() {
      try {
        const response = await fetch("/api/gmail/accounts");
        const body = (await response.json()) as { accounts?: GmailAccount[]; error?: string };
        if (!response.ok) throw new Error(body.error ?? "Unable to load Gmail accounts.");
        if (!active) return;
        const loaded = body.accounts ?? [];
        setAccounts(loaded);
        const selected = loaded.find((item) => item.is_primary)?.email ?? loaded[0]?.email ?? "";
        setAccount(selected);
        await loadInbox(selected || undefined);
      } catch (reason) {
        if (active) {
          const message = reason instanceof Error ? reason.message : "Unable to load your inbox.";
          setError(`${message} Check your Gmail connection and try again.`);
          setLoading(false);
        }
      }
    }
    void start();
    return () => {
      active = false;
    };
  }, [loadInbox]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {accounts.length > 1 ? (
          <label className="flex min-w-0 max-w-full items-center gap-2 text-sm text-secondary">
            Account
            <select
              value={account}
              onChange={(event) => {
                setAccount(event.target.value);
                void loadInbox(event.target.value);
              }}
              className="field min-h-10 min-w-0 py-1.5"
            >
              {accounts.map((item) => (
                <option key={item.id} value={item.email}>{item.email}</option>
              ))}
            </select>
          </label>
        ) : (
          <span className="text-sm text-secondary">{accounts[0]?.email}</span>
        )}
      </div>

      <SquircleSurface
        className="mt-4"
        surfaceClassName="bg-white"
        contentClassName="flex items-center gap-4 p-5"
        seedRadius={18}
        blurValue={7}
      >
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-4">
          {stats
            ? [
                ["Messages", stats.messagesTotal],
                ["Unread", stats.messagesUnread],
                ["Threads", stats.threadsTotal],
                ["Unread threads", stats.threadsUnread],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[13px] leading-none text-secondary">{label}</p>
                  <p className="mt-2 font-[family-name:var(--font-hero)] text-2xl leading-none tabular-nums">
                    {value.toLocaleString()}
                  </p>
                </div>
              ))
            : null}
        </div>
        <GlassButton
          type="button"
          onClick={() => void loadInbox(account || undefined)}
          disabled={loading}
          aria-label="Refresh inbox"
          title="Refresh inbox"
          size="icon"
          wrapperClassName="shrink-0"
        >
          <RefreshCw aria-hidden size={17} strokeWidth={1.6} className={loading ? "motion-safe:animate-spin" : ""} />
        </GlassButton>
      </SquircleSurface>

      {error && <p role="alert" className="mt-6 text-sm leading-6 text-secondary">{error}</p>}
      <p aria-live="polite" className="sr-only">
        {loading ? "Loading inbox." : error ? "" : `Inbox loaded with ${messages.length} messages.`}
      </p>

      <div className="mt-6 overflow-hidden rounded-[18px] border border-border-subtle bg-white empty:hidden">
        {loading && messages.length === 0 ? (
          <p className="p-8 text-center text-sm text-secondary">Loading inbox…</p>
        ) : error && !messages.length ? null : messages.length === 0 ? (
          <div className="p-10 text-center">
            <InboxIcon className="mx-auto size-6 text-tertiary" />
            <p className="mt-3 font-medium">No inbox messages</p>
            <p className="mt-1 text-sm text-secondary">Refresh to check for new mail.</p>
          </div>
        ) : (
          messages.map((message) => {
            const { heading, sender } = message;
            const unread = message.labelIds.includes("UNREAD");
            const noReply = needsNoReply(message.from, message.labelIds);
            const subject = message.subject.trim();
            return (
              <details key={message.id} className="group border-b border-border-subtle last:border-b-0">
              <summary className="grid cursor-pointer list-none grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-4 transition-colors duration-150 group-open:bg-surface hover:bg-surface sm:grid-cols-[auto_1fr_auto_auto_auto] sm:gap-x-4 sm:px-5">
                <span
                  className={`size-2 shrink-0 rounded-full ${
                    unread ? "bg-accent-solid" : "bg-transparent"
                  }`}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span title={heading} className={`block text-base leading-[1.4] text-pretty ${unread ? "font-medium" : "font-normal"}`}>
                    {heading}
                  </span>
                  <span className="mt-1 block truncate text-[13px] leading-[1.4] text-secondary">{sender}</span>
                </span>
                <span className="col-start-2 row-start-2 flex items-center gap-2 empty:hidden sm:col-start-3 sm:row-start-1">
                  {unread ? (
                    <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap text-primary">
                      Unread
                    </span>
                  ) : null}
                  {noReply ? (
                    <span title="No need to reply" className="rounded-full border border-[#d5dee8] bg-white px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap text-secondary">
                      No reply
                    </span>
                  ) : null}
                </span>
                <time className="hidden text-xs leading-none tabular-nums text-tertiary sm:col-start-4 sm:row-start-1 sm:block">
                  {message.date ? new Date(message.date).toLocaleDateString() : ""}
                </time>
                <ChevronDownIcon className="col-start-3 row-start-1 size-4 text-tertiary transition-transform duration-150 group-open:rotate-180 sm:col-start-5" />
              </summary>
              <div className="bg-surface pe-5 pb-5 ps-9 sm:ps-11">
                <p className="text-[13px] leading-[1.4] text-secondary">From: {message.from}</p>
                {subject && subject !== heading ? (
                  <p className="mt-4 text-[13px] leading-[1.4] text-secondary">Subject: {subject}</p>
                ) : null}
                <p className="mt-4 max-w-[65ch] text-base leading-6 text-secondary">{message.snippet || "No preview is available."}</p>
              </div>
              </details>
            );
          })
        )}
      </div>
    </div>
  );
}
