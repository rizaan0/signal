import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { listConnectedGmail } from "@/lib/gmail";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string; error?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { connected, error } = await searchParams;

  if (connected === "1") {
    redirect("/login?step=persona");
  }

  if (error === "access_denied") {
    redirect("/login?step=persona&error=access_denied");
  }

  if (error) {
    redirect(`/login?step=onboard&panel=connect&error=${encodeURIComponent(error)}`);
  }

  const accounts = await listConnectedGmail(session.user.id);
  if (accounts.length > 0) {
    redirect("/chat");
  }

  redirect("/login?step=onboard");
}
