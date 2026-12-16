"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuthNavigation } from "./auth-swap";
import { ShaderHeader } from "@/components/shader-nav";

const RULE =
  "color-mix(in srgb, color-mix(in srgb, #182e5f 10%, #efefef) 55%, transparent)";
const GLOW = "0 0 6px #182e5f14";
export const authButtonClass =
  "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[2px] bg-white px-4 py-2 text-base font-medium text-[#191b1f] transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:opacity-90 motion-safe:active:scale-[0.96] disabled:opacity-60";

export const authSecondaryClass =
  "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[2px] border border-white/35 bg-white/5 px-3 py-2 text-base text-white transition-[scale,background-color] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-white/10 motion-safe:active:scale-[0.96]";

export const authFieldClass =
  "h-11 w-full rounded-[2px] border border-white/35 bg-black/25 px-3 text-base text-white placeholder:text-white/65 transition-[border-color,background-color] duration-150 focus:border-white focus:bg-black/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const authLabelClass =
  "text-sm leading-4 text-white/90";

export function AuthTitle({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={`font-[family-name:var(--font-hero)] text-[clamp(1.75rem,8vw,2.5rem)] leading-[1.1] font-normal tracking-[-0.02em] text-balance text-white ${className}`}
    >
      {children}
    </h1>
  );
}

export function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  const navigate = useAuthNavigation();
  return (
    <Link
      href={href}
      scroll={false}
      onNavigate={(event) => {
        if (!navigate) return;
        event.preventDefault();
        navigate(href);
      }}
      className="text-white underline underline-offset-4 transition-opacity duration-150 hover:opacity-80 active:opacity-60"
    >
      {children}
    </Link>
  );
}

export function AuthPanel({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}

export function AuthFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const step = useSearchParams().get("step");
  const introTarget = (pathname === "/register" || pathname === "/login") && !step;
  const [played, setPlayed] = useState(false);
  const entering = introTarget && !played;

  return (
    <main className="relative z-10 flex h-dvh flex-col overflow-hidden bg-transparent font-[family-name:var(--font-nav)] text-white">
      {pathname === "/register" ? null : <ShaderHeader />}
      <div
        className="pointer-events-none invisible absolute inset-x-0 top-[68px] bottom-20 flex items-center justify-center px-4"
        aria-hidden
      >
        <section className="flex w-[min(1146px,100%)] flex-col items-center text-center">
          <div
            data-hero-anchor
            className="font-[family-name:var(--font-hero)] leading-[0.96] font-normal tracking-[-0.015em] whitespace-nowrap"
            style={{ fontSize: "calc(1.025 * clamp(42px, min(13.2vw, 48svh - 129.6px), 191.803px))" }}
          >
            <span className="block">A smarter</span>
            <span className="block">way to inbox</span>
          </div>
          <p className="mt-[clamp(23px,calc(6vh-5px),83px)] text-[18px] leading-[calc(24/18)] font-normal">
            The intelligent workspace for modern email.
          </p>
        </section>
      </div>
      <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-4 sm:px-8">
        <div className="flex min-h-full items-center justify-center py-4">
          <div className="w-full max-w-[31rem]">
            <div
              data-signup-intro={entering ? "" : undefined}
              onAnimationEnd={(event) => {
                if (event.animationName === "signup-content") setPlayed(true);
              }}
              className="auth-frame border px-5 py-6 sm:px-9 sm:py-8 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-white"
              style={{ borderColor: RULE, boxShadow: GLOW }}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
