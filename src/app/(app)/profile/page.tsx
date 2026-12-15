import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getAppUser } from "@/lib/app-data";
import { listConnectedGmail } from "@/lib/gmail";
import { ProfileInterface } from "@/components/profile-interface";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [user, accounts] = await Promise.all([
    getAppUser(session.user.id, session.user),
    listConnectedGmail(session.user.id),
  ]);

  return <ProfileInterface user={user} accounts={accounts} />;
}
