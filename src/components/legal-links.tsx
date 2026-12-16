import Link from "next/link";
import { GlassButton } from "@/components/ui/glass-button";

export function LegalLinks({ omit }: { omit?: "privacy" | "terms" }) {
  return (
    <div className="flex flex-wrap gap-3">
      {omit === "privacy" ? null : (
        <GlassButton asChild size="sm">
          <Link href="/legal/privacy">Privacy policy</Link>
        </GlassButton>
      )}
      {omit === "terms" ? null : (
        <GlassButton asChild size="sm">
          <Link href="/legal/terms">Terms of service</Link>
        </GlassButton>
      )}
    </div>
  );
}
