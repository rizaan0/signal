import Link from "next/link";
import { PrivacyPolicy } from "@/components/privacy-policy";
import { GlassButton } from "@/components/ui/glass-button";

export default function PrivacyPage() {
  return (
    <main className="on-white-surface min-h-dvh bg-white font-[family-name:var(--font-nav)]">
      <article className="account-surface mx-auto max-w-2xl px-5 py-8 sm:px-8 sm:py-14">
        <GlassButton asChild size="sm">
          <Link href="/">Back to Signal</Link>
        </GlassButton>
        <h1 className="workspace-title mt-8 mb-8">Privacy policy</h1>
        <PrivacyPolicy />
      </article>
    </main>
  );
}
