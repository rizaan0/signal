import type { Metadata } from "next";
import { LegalShader } from "@/components/legal-shader";
import { PrivacyPolicy } from "@/components/privacy-policy";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Signal handles Gmail, Calendar, and account data.",
};

export default function PrivacyPage() {
  return (
    <LegalShader title="Privacy policy.">
      <PrivacyPolicy dense />
    </LegalShader>
  );
}
