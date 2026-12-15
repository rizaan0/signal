import type { ReactNode } from "react";
import { AuthFrame } from "@/components/auth-frame";
import { AuthSwap } from "@/components/auth-swap";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthFrame>
      <AuthSwap>{children}</AuthSwap>
    </AuthFrame>
  );
}
