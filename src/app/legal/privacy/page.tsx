import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { PrivacyPolicy } from "@/components/privacy-policy";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Signal handles Gmail, Calendar, and account data.",
};

export default function SignedInPrivacyPage() {
  return (
    <LegalPage title="Privacy policy" omit="privacy">
      <PrivacyPolicy />
    </LegalPage>
  );
}
