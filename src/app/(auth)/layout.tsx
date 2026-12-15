import { Suspense, type ReactNode } from "react";
import { AuthFrame } from "@/components/auth-frame";
import { AuthSwap } from "@/components/auth-swap";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <AuthFrame>
        <AuthSwap>{children}</AuthSwap>
      </AuthFrame>
    </Suspense>
  );
}
