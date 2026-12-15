"use client";

import Link from "next/link";
import { useState } from "react";
import type { ConversationSummary } from "@/lib/app-data";
import { GlassButton } from "@/components/ui/glass-button";
import { WorkspaceSearch } from "@/components/workspace-search";

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: new Date(value).getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  }).format(new Date(value));
}

export function ConversationList({
  initial,
}: {
  initial: ConversationSummary[];
}) {
  const [items, setItems] = useState(initial);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function search(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/conversations?q=${encodeURIComponent(query)}`);
      const body = (await response.json()) as {
        conversations?: ConversationSummary[];
        error?: string;
      };
      if (!response.ok) throw new Error(body.error ?? "Unable to search conversations.");
      setItems(body.conversations ?? []);
    } catch (reason) {
      const message =
        reason instanceof Error ? reason.message : "Unable to search conversations.";
      setError(`${message} Check your connection and try again.`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <WorkspaceSearch label="Search conversations" query={query} onChange={setQuery} onSubmit={search} loading={loading} />
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      <p aria-live="polite" className="sr-only">
        {loading ? "Searching conversations." : `${items.length} conversations shown.`}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-1">
        {items.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-base font-normal leading-normal">
              {query.trim() ? `No results for “${query.trim()}”` : "No conversations yet"}
            </p>
            <p className="mx-auto mt-2 max-w-[42ch] text-[13px] leading-[1.4] text-pretty text-secondary">
              {query.trim() ? "Try another title or phrase." : "Chats you start appear here."}
            </p>
            <div className="mt-4 flex justify-center">
              {query.trim() ? (
                <GlassButton
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setItems(initial);
                  }}
                  size="sm"
                  className="font-normal text-secondary"
                >
                  Clear search
                </GlassButton>
              ) : (
                <GlassButton asChild size="sm">
                  <Link href="/chat" className="font-normal text-secondary">
                    Start new chat
                  </Link>
                </GlassButton>
              )}
            </div>
          </div>
        ) : (
          items.map((conversation) => (
            <Link
              key={conversation.id}
              href={`/chat/${conversation.id}`}
              className="group flex min-h-16 items-center justify-between gap-4 rounded-2xl px-4 py-3 transition-[border-color,background-color] duration-150 hover:bg-surface"
            >
              <span className="min-w-0">
                <span className="block break-words text-base font-normal leading-normal">
                  {conversation.title || "Untitled conversation"}
                </span>
                <span className="mt-1 block text-[13px] leading-[1.4] text-secondary">
                  Updated {formatDate(conversation.updated_at)}
                </span>
              </span>
              <span aria-hidden="true" className="text-secondary transition-transform duration-150 group-hover:translate-x-0.5">→</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
