"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { Calendar, Mail } from "lucide-react";

// Human Delta --hd-border-subtle, composited on white as #ebec ef.
const RULE =
  "color-mix(in srgb, color-mix(in srgb, #182e5f 10%, #efefef) 55%, transparent)";
const GLOW = "0 0 6px #182e5f14";
const SHADER_SRC = "/shader%20video/shader.mp4";
const LOOP_FADE_S = 0.8;

export function LandingIntro() {
  const leadingRef = useRef<HTMLVideoElement>(null);
  const trailingRef = useRef<HTMLVideoElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const leading = leadingRef.current;
    const trailing = trailingRef.current;
    if (!leading || !trailing) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let active = leading;
    let idle = trailing;
    let handoff = false;
    let primed = false;
    let fadeStart = 0;
    let frame = 0;
    let stopped = false;

    idle.style.opacity = "0";
    active.style.opacity = "1";

    const playIfAllowed = (video: HTMLVideoElement) => {
      if (motion.matches) {
        video.pause();
        return;
      }
      void video.play();
    };

    const finishHandoff = () => {
      active.pause();
      active.style.opacity = "0";
      active.style.zIndex = "0";
      idle.style.opacity = "1";
      idle.style.zIndex = "1";
      const finished = active;
      active = idle;
      idle = finished;
      handoff = false;
      primed = false;
      fadeStart = 0;
    };

    const step = () => {
      if (stopped || motion.matches) return;
      const duration = active.duration;
      if (!Number.isFinite(duration) || duration <= LOOP_FADE_S) return;
      const remaining = Math.max(0, duration - active.currentTime);
      if (remaining > LOOP_FADE_S && !active.ended) return;
      if (!handoff) {
        handoff = true;
        primed = false;
        idle.style.opacity = "0";
        idle.style.zIndex = "1";
        active.style.zIndex = "0";
        const arm = () => {
          primed = true;
          fadeStart = performance.now();
          playIfAllowed(idle);
        };
        if (idle.currentTime > 0.05) {
          idle.addEventListener("seeked", arm, { once: true });
          idle.currentTime = 0;
        } else {
          arm();
        }
      }
      const blend = !primed ? 0 : Math.min(1, (performance.now() - fadeStart) / (LOOP_FADE_S * 1000));
      active.style.opacity = "1";
      idle.style.opacity = String(Math.min(1, Math.max(0, blend)));
      if (primed && blend >= 1) finishHandoff();
    };

    const tick = () => {
      step();
      if (!stopped) frame = requestAnimationFrame(tick);
    };

    leading.addEventListener("timeupdate", step);
    trailing.addEventListener("timeupdate", step);

    const sync = () => {
      if (motion.matches) {
        handoff = false;
        primed = false;
        fadeStart = 0;
        leading.pause();
        trailing.pause();
        active.style.opacity = "1";
        active.style.zIndex = "1";
        idle.style.opacity = "0";
        idle.style.zIndex = "0";
        return;
      }
      playIfAllowed(active);
    };

    sync();
    motion.addEventListener("change", sync);
    frame = requestAnimationFrame(tick);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      leading.removeEventListener("timeupdate", step);
      trailing.removeEventListener("timeupdate", step);
      motion.removeEventListener("change", sync);
    };
  }, []);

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
    <main ref={mainRef} className="relative flex h-dvh flex-col overflow-hidden bg-white">
      <div className="intro-shader pointer-events-none absolute inset-0 z-0" aria-hidden>
        <video
          ref={leadingRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={SHADER_SRC}
          autoPlay
          muted
          playsInline
          preload="auto"
        />
        <video
          ref={trailingRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={SHADER_SRC}
          muted
          playsInline
          preload="auto"
        />
      </div>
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
            className="font-[family-name:var(--font-hero)] leading-[0.96] font-normal tracking-[-0.015em] whitespace-nowrap"
            style={{ fontSize: "calc(1.09 * clamp(42px, min(13.2vw, 48svh - 129.6px), 191.803px))" }}
          >
            <span className="block">A smarter</span>
            <span className="block">way to inbox</span>
          </h1>
          <p className="mt-[clamp(28px,6vh,88px)] text-[18px] leading-[calc(24/18)] font-normal">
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
            <Link
              href="/register"
              className="ms-1 inline-flex h-10 items-center rounded-[2px] bg-white px-5 text-base font-medium whitespace-nowrap text-[#191b1f] transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:opacity-90 active:scale-[0.96] sm:ms-2 sm:px-7"
            >
              Get started
            </Link>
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
      <div className="pointer-events-none absolute inset-x-0 top-auto bottom-8 z-10">
        <div className="mx-auto flex max-w-[1100px] justify-center px-8">
          <section aria-labelledby="integrates-heading" className="intro-ui flex flex-col items-center gap-3">
            <p id="integrates-heading" className="text-xs leading-4 font-normal text-white/70">
              Integrates with
            </p>
            <ul className="flex items-center gap-6 text-white/70">
              <li>
                <Mail className="size-6" strokeWidth={1.5} aria-label="Gmail" />
              </li>
              <li>
                <Calendar className="size-6" strokeWidth={1.5} aria-label="Google Calendar" />
              </li>
            </ul>
          </section>
        </div>
      </div>
    </main>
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
