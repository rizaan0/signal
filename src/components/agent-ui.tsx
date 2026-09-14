"use client";

import { useEffect, useState } from "react";
import type { AgentRun } from "@/lib/agent";

const WRITE_TOOLS = new Set([
  "archive_messages",
  "trash_messages",
  "star_messages",
  "send_email",
  "reply_to_message",
  "draft_email",
  "create_calendar_event",
  "update_calendar_event",
  "delete_calendar_event",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function recordsFrom(value: unknown, keys: string[]): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.filter(isRecord);
  if (!isRecord(value)) return [];
  for (const key of keys) {
    const inner = value[key];
    if (Array.isArray(inner)) return inner.filter(isRecord);
    if (isRecord(inner)) return [inner];
  }
  return [value];
}

function cleanEmailBody(value: string): string {
  return value
    .replace(/<(https?:\/\/[^>\s]+)>/gi, "$1")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatWhen(value: string): string {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const d = new Date(`${value}T00:00:00`);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString(undefined, { dateStyle: "medium" });
    }
    return value;
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function useFormattedWhen(value: string): string {
  const [label, setLabel] = useState(value);
  useEffect(() => {
    setLabel(formatWhen(value) || value);
  }, [value]);
  return label;
}

function danglingWrite(run: AgentRun): boolean {
  const results = new Set<string>();
  for (const message of run.messages) {
    if (message.role === "tool") results.add(message.toolCallId);
  }
  for (const message of run.messages) {
    if (message.role !== "assistant") continue;
    for (const call of message.toolCalls ?? []) {
      if (WRITE_TOOLS.has(call.name) && !results.has(call.id)) return true;
    }
  }
  return false;
}

type UiPayload = { component: string; data: unknown };

function uiPayloads(run: AgentRun): UiPayload[] {
  const payloads: UiPayload[] = [];
  for (const message of run.messages) {
    if (message.role !== "assistant") continue;
    for (const call of message.toolCalls ?? []) {
      if (call.name !== "render_ui" || !isRecord(call.args)) continue;
      const component = text(call.args.component);
      if (!component) continue;
      payloads.push({ component, data: call.args.data });
    }
  }
  return payloads;
}

function EmailListItem({ item }: { item: Record<string, unknown> }) {
  const when = useFormattedWhen(text(item.date));
  return (
    <li className="py-2.5 first:pt-0 last:pb-0">
      <p className="font-medium [overflow-wrap:anywhere]">{text(item.subject) || "(no subject)"}</p>
      <p className="mt-0.5 text-xs text-tertiary [overflow-wrap:anywhere]">
        {[text(item.from), when].filter(Boolean).join(" · ")}
      </p>
      {text(item.snippet) ? (
        <p className="mt-1 line-clamp-2 text-xs text-secondary [overflow-wrap:anywhere]">
          {text(item.snippet)}
        </p>
      ) : null}
    </li>
  );
}

function EmailList({ data }: { data: unknown }) {
  const items = recordsFrom(data, ["messages", "emails", "items"]);
  if (items.length === 0) return null;
  return (
    <ul className="divide-y divide-border-subtle">
      {items.map((item, index) => (
        <EmailListItem key={text(item.id) || String(index)} item={item} />
      ))}
    </ul>
  );
}

function EmailCard({ data }: { data: unknown }) {
  const item = recordsFrom(data, ["email", "message", "messages"])[0];
  const formattedDate = useFormattedWhen(item ? text(item.date) : "");
  if (!item) return null;
  const rows = [
    ["From", text(item.from)],
    ["To", text(item.to)],
    ["Date", formattedDate || text(item.date)],
  ].filter(([, value]) => value);
  const body = cleanEmailBody(text(item.body) || text(item.snippet));
  return (
    <div>
      <p className="text-pretty font-medium [overflow-wrap:anywhere]">
        {text(item.subject) || "(no subject)"}
      </p>
      {rows.length ? (
        <dl className="mt-2 space-y-2 text-xs">
          {rows.map(([label, value]) => (
            <div key={label} className="flex gap-2">
              <dt className="shrink-0 text-tertiary">{label}</dt>
              <dd className="min-w-0 [overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {body ? (
        <div
          tabIndex={0}
          aria-label="Message body"
          className="mt-4 max-h-64 overflow-y-auto overscroll-contain whitespace-pre-wrap text-sm leading-[1.5] text-secondary [overflow-wrap:anywhere]"
        >
          {body}
        </div>
      ) : null}
    </div>
  );
}

function EventListItem({ item }: { item: Record<string, unknown> }) {
  const start = useFormattedWhen(text(item.start));
  const end = useFormattedWhen(text(item.end));
  const when = start && end && start !== end ? `${start} – ${end}` : start || end;
  return (
    <li className="py-2.5 first:pt-0 last:pb-0">
      <p className="font-medium [overflow-wrap:anywhere]">{text(item.summary) || "(no title)"}</p>
      {when ? <p className="mt-0.5 text-xs text-tertiary">{when}</p> : null}
      {text(item.location) ? (
        <p className="mt-1 text-xs text-secondary [overflow-wrap:anywhere]">{text(item.location)}</p>
      ) : null}
    </li>
  );
}

function EventList({ data }: { data: unknown }) {
  const items = recordsFrom(data, ["events", "items"]);
  if (items.length === 0) return null;
  return (
    <ul className="divide-y divide-border-subtle">
      {items.map((item, index) => (
        <EventListItem key={text(item.id) || String(index)} item={item} />
      ))}
    </ul>
  );
}

export function AgentUiBlocks({ run }: { run: AgentRun }) {
  if (run.status === "cancelled") return null;
  if (run.status === "done" && danglingWrite(run)) return null;

  const payloads = uiPayloads(run);
  if (payloads.length === 0) return null;

  return (
    <div className="mb-3 space-y-2">
      {payloads.map((payload, index) => {
        if (payload.component === "email_list") {
          return <EmailList key={index} data={payload.data} />;
        }
        if (payload.component === "email_card") {
          return <EmailCard key={index} data={payload.data} />;
        }
        if (payload.component === "event_list") {
          return <EventList key={index} data={payload.data} />;
        }
        return null;
      })}
    </div>
  );
}
