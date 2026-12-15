"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AppUser, ConversationSummary } from "@/lib/app-data";
import type { AppModalView } from "@/components/app-modal";
import {
  HistoryIcon,
  InboxIcon,
  PanelLeftIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/icons";
import { ProfileMenu } from "@/components/profile-menu";
import { GlassButton } from "@/components/ui/glass-button";

const NAVIGATION = [
  { href: "/inbox", label: "Inbox", icon: InboxIcon },
  { href: "/search", label: "Search", icon: SearchIcon },
  { href: "/conversations", label: "Conversations", icon: HistoryIcon },
];

export function AppSidebar({
  user,
  conversations,
  onNavigate,
  onClose,
  onOpenModal,
  closeLabel = "Close sidebar",
}: {
  user: AppUser;
  conversations: ConversationSummary[];
  onNavigate?: () => void;
  onClose?: () => void;
  onOpenModal: (view: AppModalView) => void;
  closeLabel?: string;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full min-h-0 flex-col px-3 py-3">
      <div className="mb-3 flex items-center gap-1">
        <Link
          href="/chat"
          onClick={onNavigate}
          className="flex min-h-10 min-w-0 flex-1 items-center gap-[0.22em] overflow-visible rounded-xl px-1.5 font-[family-name:var(--font-nav)] text-base leading-[1.2]"
        >
          <svg
            aria-hidden
            className="h-[0.92em] aspect-[680/829] shrink-0 -translate-y-[0.04em]"
            fill="currentColor"
            viewBox="0 0 680 829"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M302 0L680 224L680 668L402 829L402 394L18 165Z" />
            <path d="M277 468L277 803L0 635Z" />
          </svg>
          <span className="font-normal tracking-[-0.03em]">Signal</span>
        </Link>
        {onClose ? (
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="flex size-10 shrink-0 items-center justify-center rounded-full"
          >
            <PanelLeftIcon className="size-5" />
          </button>
        ) : null}
      </div>

      <GlassButton asChild size="nav" className="w-full">
        <Link
          href="/chat"
          onClick={onNavigate}
          aria-current={pathname === "/chat" ? "page" : undefined}
          className={pathname === "/chat" ? "font-semibold text-primary" : "font-normal text-secondary"}
        >
          <PlusIcon className="size-[1.1rem]" />
          New chat
        </Link>
      </GlassButton>

      <nav aria-label="Primary" className="mt-4 space-y-1">
        {NAVIGATION.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <GlassButton asChild key={href} size="nav" className="w-full">
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={active ? "font-semibold text-primary" : "text-secondary"}
              >
                <Icon className="size-[1.1rem]" />
                {label}
              </Link>
            </GlassButton>
          );
        })}
      </nav>

      <div className="mt-6 flex min-h-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-3">
          <p className="text-xs font-medium text-tertiary">Recent</p>
          {conversations.length > 0 ? (
            <Link
              href="/conversations"
              onClick={onNavigate}
              className="flex min-h-10 items-center rounded-lg px-2 text-xs text-secondary hover:text-primary"
            >
              View all
            </Link>
          ) : null}
        </div>
        <div className="mt-2 min-h-0 flex-1 space-y-0.5 overflow-y-auto">
          {conversations.length === 0 ? (
            <p className="px-3 py-2 text-xs leading-5 text-tertiary">
              Your conversations will appear here.
            </p>
          ) : (
            conversations.slice(0, 5).map((conversation) => {
              const href = `/chat/${conversation.id}`;
              const active = pathname === href;
              return (
                <Link
                  key={conversation.id}
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  title={conversation.title || "Untitled conversation"}
                  className={`flex min-h-10 items-center truncate rounded-xl px-3 py-2 text-sm transition-colors duration-150 ${
                    active
                      ? "font-semibold text-primary"
                      : "text-secondary hover:text-primary"
                  }`}
                >
                  {conversation.title || "Untitled conversation"}
                </Link>
              );
            })
          )}
        </div>
      </div>

      <ProfileMenu user={user} onNavigate={onNavigate} onOpenModal={onOpenModal} />
    </div>
  );
}
