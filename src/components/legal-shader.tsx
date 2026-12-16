"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ShaderLink } from "@/components/shader-nav";

const RULE =
  "color-mix(in srgb, color-mix(in srgb, #182e5f 10%, #efefef) 55%, transparent)";
const GLOW = "0 0 6px #182e5f14";

export function LegalShader({ title, children }: { title: string; children: ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [played, setPlayed] = useState(false);
  const [shown, setShown] = useState(1);

  useEffect(() => {
    setPlayed(false);
    setShown(1);
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [title]);

  const unlisten = useRef<(() => void) | null>(null);
  const bindScroller = useRef((node: HTMLDivElement | null) => {
    unlisten.current?.();
    unlisten.current = null;
    scroller.current = node;
    if (!node) return;
    const sync = () => {
      const remain = node.scrollHeight - node.scrollTop - node.clientHeight;
      setShown(Math.min(1, Math.max(0, remain / 64)));
    };
    node.addEventListener("scroll", sync, { passive: true });
    unlisten.current = () => node.removeEventListener("scroll", sync);
    sync();
  }).current;

  return (
    <main className="relative z-10 flex h-dvh flex-col overflow-hidden bg-transparent font-[family-name:var(--font-nav)] text-white">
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
              data-signup-intro={played ? undefined : ""}
              onAnimationEnd={(event) => {
                if (event.animationName === "signup-content") setPlayed(true);
              }}
              className="auth-frame flex h-[528px] flex-col overflow-hidden border px-5 py-6 sm:h-[554px] sm:px-9 sm:py-8"
              style={{ borderColor: RULE, boxShadow: GLOW }}
            >
              <h1 className="shrink-0 font-[family-name:var(--font-hero)] text-[clamp(1.75rem,8vw,2.5rem)] leading-[1.1] font-normal tracking-[-0.02em] text-balance text-white">
                {title}
              </h1>
              <div className="mt-6 flex min-h-0 flex-1 flex-col">
                <ShaderLink
                  href="/"
                  className="mb-4 inline-flex min-h-10 shrink-0 items-center self-start text-[13px] leading-none text-white/80 underline decoration-white/40 underline-offset-4 transition-opacity duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:text-white hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  Back to home
                </ShaderLink>
                <div ref={bindScroller} className="legal-scroller min-h-0 flex-1 overflow-y-auto">
                  {children}
                </div>
                <button
                  type="button"
                  aria-hidden={shown < 0.05 ? true : undefined}
                  tabIndex={shown < 0.05 ? -1 : 0}
                  className={`mt-4 flex min-h-10 shrink-0 items-center justify-center gap-2 text-[13px] leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${shown < 0.05 ? "pointer-events-none" : ""}`}
                  style={{ color: "rgb(255 255 255 / 0.92)", opacity: shown }}
                  onClick={() => {
                    const el = scroller.current;
                    if (!el) return;
                    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                    el.scrollBy({
                      top: Math.max(120, el.clientHeight * 0.6),
                      behavior: reduce ? "auto" : "smooth",
                    });
                  }}
                >
                  <svg viewBox="0 0 14 8" className="h-2 w-3.5" fill="none" aria-hidden>
                    <path d="M1 1.25 7 6.75 13 1.25" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  scroll
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
