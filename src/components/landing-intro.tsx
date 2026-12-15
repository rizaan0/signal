"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Human Delta --hd-border-subtle, composited on white as #ebec ef.
const RULE =
  "color-mix(in srgb, color-mix(in srgb, #182e5f 10%, #efefef) 55%, transparent)";
const GLOW = "0 0 6px #182e5f14";

export function LandingIntro() {
  const mainRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const lockup = lockupRef.current;
    const slot = slotRef.current;
    const ghost = ghostRef.current;
    const main = mainRef.current;
    if (!lockup || !slot || !ghost || !main) return;

    const place = () => {
      const mainBox = main.getBoundingClientRect();
      const slotBox = slot.getBoundingClientRect();
      const ghostBox = ghost.getBoundingClientRect();
      if (!slotBox.width || !ghostBox.width) return;
      lockup.style.left = `${slotBox.left - mainBox.left}px`;
      lockup.style.top = `${slotBox.top - mainBox.top}px`;
      lockup.style.setProperty("--logo-x", `${ghostBox.left + ghostBox.width / 2 - (slotBox.left + slotBox.width / 2)}px`);
      lockup.style.setProperty("--logo-y", `${ghostBox.top + ghostBox.height / 2 - (slotBox.top + slotBox.height / 2)}px`);
      lockup.style.setProperty("--logo-scale", String(ghostBox.width / slotBox.width));
    };

    place();
    void document.fonts?.ready.then(place);
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, []);

  return (
    <main ref={mainRef} className="relative z-10 flex h-dvh flex-col overflow-hidden bg-transparent">
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <div
          ref={ghostRef}
          className="invisible flex items-center gap-[0.22em] font-[family-name:var(--font-nav)] text-[clamp(4.5rem,9vw,7.25rem)] leading-none"
          aria-hidden
        >
          <SignalLockup />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-[68px] bottom-20 z-10 flex items-center justify-center px-4">
        <section className="intro-ui flex w-[min(1146px,100%)] flex-col items-center text-center text-white">
          <h1
            data-hero-anchor
            className="font-[family-name:var(--font-hero)] leading-[0.96] font-normal tracking-[-0.015em] whitespace-nowrap"
            style={{ fontSize: "calc(1.025 * clamp(42px, min(13.2vw, 48svh - 129.6px), 191.803px))" }}
          >
            <span className="block">A smarter</span>
            <span className="block">way to inbox</span>
          </h1>
          <p className="mt-[clamp(23px,calc(6vh-5px),83px)] text-[18px] leading-[calc(24/18)] font-normal">
            The intelligent workspace for modern email.
          </p>
        </section>
      </div>
      <div
        ref={lockupRef}
        className="intro-mark pointer-events-none absolute z-20 flex items-center gap-[0.22em] font-[family-name:var(--font-nav)] text-base leading-none text-white"
      >
        <SignalLockup />
      </div>
      <header className="intro-borders relative z-10 h-[68px] shrink-0 overflow-hidden">
        <div
          className="mx-auto flex h-full max-w-[1100px] items-center border-x ps-6 pe-4 sm:ps-8 sm:pe-5"
          style={{ borderColor: RULE }}
        >
          <div
            ref={slotRef}
            className="invisible flex shrink-0 items-center gap-[0.22em] font-[family-name:var(--font-nav)] text-base leading-none"
            aria-hidden
          >
            <SignalLockup />
          </div>
          <nav
            aria-label="Primary"
            className="intro-ui ms-auto flex items-center gap-4 font-[family-name:var(--font-nav)] text-base leading-none text-white sm:gap-6"
          >
            <Link
              href="/"
              className="inline-flex h-10 items-center font-normal whitespace-nowrap transition-opacity hover:opacity-70"
            >
              Home
            </Link>
            <Link
              href="/#features"
              className="inline-flex h-10 items-center font-normal whitespace-nowrap transition-opacity hover:opacity-70"
            >
              Features
            </Link>
            <GetStarted />
          </nav>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-px" style={{ background: RULE }} />
      </header>
      <div className="relative z-10 min-h-0 flex-1">
        <div
          aria-hidden
          className="intro-borders pointer-events-none absolute inset-y-0 left-6 w-px md:left-16"
          style={{ background: RULE, boxShadow: GLOW }}
        />
        <div
          aria-hidden
          className="intro-borders pointer-events-none absolute inset-y-0 right-6 w-px md:right-16"
          style={{ background: RULE, boxShadow: GLOW }}
        />
      </div>
    </main>
  );
}

function GetStarted() {
  const router = useRouter();
  const [href, setHref] = useState("/register");
  const resolved = useRef(false);
  const leaving = useRef(false);
  const lookup = useRef<Promise<boolean> | null>(null);

  function go(next: string) {
    if (leaving.current) return;
    leaving.current = true;
    const root = document.documentElement;
    root.dataset.screenLeave = "";
    let started = false;
    const finish = () => {
      if (started) return;
      started = true;
      root.removeEventListener("animationend", onEnd);
      router.push(next);
    };
    const onEnd = (event: AnimationEvent) => {
      if (event.animationName === "screen-leave") finish();
    };
    root.addEventListener("animationend", onEnd);
    window.setTimeout(finish, 700);
  }

  function session() {
    lookup.current ??= fetch("/api/session")
      .then((response) => response.json())
      .then((body: { signedIn?: boolean }) => Boolean(body.signedIn))
      .catch(() => false);
    return lookup.current;
  }

  useEffect(() => {
    void session().then((signedIn) => {
      resolved.current = true;
      if (!signedIn) return;
      setHref("/chat");
      router.prefetch("/chat");
    });
  }, [router]);

  return (
    <Link
      href={href}
      className="ms-1 inline-flex h-10 items-center rounded-[2px] bg-white px-5 text-base font-medium whitespace-nowrap text-[#191b1f] transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:opacity-90 active:scale-[0.96] sm:ms-2 sm:px-7"
      onClick={(event) => {
        event.preventDefault();
        if (resolved.current) {
          go(href);
          return;
        }
        void session().then((signedIn) => {
          go(signedIn ? "/chat" : "/register");
        });
      }}
    >
      Get started
    </Link>
  );
}

function SignalLockup() {
  return (
    <>
      <svg
        aria-hidden
        className="h-[1.05em] aspect-[680/829] shrink-0"
        fill="currentColor"
        viewBox="0 0 680 829"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M302 0L680 224L680 668L402 829L402 394L18 165Z" />
        <path d="M277 468L277 803L0 635Z" />
      </svg>
      <p className="font-normal tracking-[-0.03em]">Signal</p>
    </>
  );
}
