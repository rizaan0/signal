import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LandingIntro } from "@/components/landing-intro";

export default async function Home() {
  let session = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }
  if (session) {
    redirect("/onboarding");
  }

  return <LandingIntro />;
}
