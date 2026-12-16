import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { TermsOfService } from "@/components/terms-of-service";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The rules for using Signal.",
};

export default function SignedInTermsPage() {
  return (
    <LegalPage title="Terms of service" omit="terms">
      <TermsOfService />
    </LegalPage>
  );
}