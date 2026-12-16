import type { Metadata } from "next";
import { LegalShader } from "@/components/legal-shader";
import { TermsOfService } from "@/components/terms-of-service";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The rules for using Signal.",
};

export default function TermsPage() {
  return (
    <LegalShader title="Terms of service.">
      <TermsOfService dense />
    </LegalShader>
  );
}
