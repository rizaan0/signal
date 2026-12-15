import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getAppUser } from "@/lib/app-data";
import { listConnectedGmail } from "@/lib/gmail";
import type { GmailAccount } from "@/components/mail-list";
import { SettingsInterface } from "@/components/settings-interface";

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const { section } = await searchParams;
  const initialSection = section === "gmail" || section === "notifications" || section === "privacy" ? section : "account";
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [user, accounts] = await Promise.all([
    getAppUser(session.user.id, session.user),
    listConnectedGmail(session.user.id),
  ]);

  return (
    <SettingsInterface
      key={initialSection}
      initialSection={initialSection}
      user={user}
      initialAccounts={accounts as GmailAccount[]}
    />
  );
}
