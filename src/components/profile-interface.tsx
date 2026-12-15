"use client";

import Link from "next/link";
import type { AppUser } from "@/lib/app-data";
import { BellIcon, MailIcon, UserIcon } from "@/components/icons";
import { GlassButton } from "@/components/ui/glass-button";
import type { SettingsSection } from "@/components/settings-interface";
import { HoloCard } from "@/components/holo/HoloCard";
import "@/components/holo/holo.css";

export type ConnectedAccount = {
  id: string;
  email: string;
  is_primary: boolean;
};

export function ProfileInterface({
  user,
  accounts,
  embedded = false,
  onOpenAccount,
}: {
  user: AppUser;
  accounts: ConnectedAccount[];
  embedded?: boolean;
  onOpenAccount?: (section: SettingsSection) => void;
}) {
  const primary = accounts.find((account) => account.is_primary) ?? accounts[0];
  const actions = [
    { section: "account", label: "Edit profile", Icon: UserIcon },
    { section: "gmail", label: primary ? "Manage Gmail" : "Connect Gmail", Icon: MailIcon },
    { section: "notifications", label: "Notifications", Icon: BellIcon },
  ] as const;

  return (
    <section className={embedded ? "flex h-full items-center px-6 py-8 sm:px-10" : "workspace-page"}>
      <div className="mx-auto grid w-full max-w-3xl items-center gap-8 md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] md:gap-10">
        <div className="profile-holo-slot mx-auto w-full min-w-0 max-w-[18rem]">
          <HoloCard name={user.name} email={user.email} />
        </div>
        <div className="min-w-0">
          <h1 className="font-[family-name:var(--font-hero)] text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.1] font-normal tracking-[-0.02em]">
            Profile
          </h1>
          <p className="mt-3 text-base leading-6">{user.name.trim() || "Signal user"}</p>
          <p className="mt-1 break-words text-[13px] leading-[1.4] text-secondary">
            {primary?.email ?? "No inbox connected"}
          </p>
          <nav aria-label="Profile settings" className="mt-6 space-y-2">
            {actions.map(({ section, label, Icon }) => {
              const content = <><Icon className="size-[1.1rem]" />{label}</>;
              return onOpenAccount ? (
                <GlassButton key={section} size="nav" onClick={() => onOpenAccount(section)}>
                  {content}
                </GlassButton>
              ) : (
                <GlassButton key={section} size="nav" asChild>
                  <Link href={`/settings?section=${section}`}>{content}</Link>
                </GlassButton>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
}
