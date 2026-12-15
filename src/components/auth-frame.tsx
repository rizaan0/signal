"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { useAuthNavigation } from "./auth-swap";

const RULE =
  "color-mix(in srgb, color-mix(in srgb, #182e5f 10%, #efefef) 55%, transparent)";
const GLOW = "0 0 6px #182e5f14";
const SHADER_SRC = "/shader%20video/shader.mp4";
const LOOP_FADE_S = 0.8;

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

export function AuthLead({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-base leading-normal text-pretty text-white/80">{children}</p>;
}

export function AuthDots({ items }: { items: string[] }) {
  return (
    <ul className="mt-6 flex list-disc flex-col gap-3 ps-5 text-base leading-normal text-white/85 marker:text-white/60">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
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

function Shader() {
  const leadingRef = useRef<HTMLVideoElement>(null);
  const trailingRef = useRef<HTMLVideoElement>(null);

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
      motion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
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
  );
}

export function AuthPanel({ children, step }: { children: ReactNode; step?: number }) {
  return (
    <div key={step} className={step ? "auth-enter" : undefined}>
      {step && (
        <p className="mb-5 flex items-center gap-3 text-[13px] text-white/80">
          Step {step} of 4
          <span aria-hidden className="flex gap-1">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className={`h-0.5 w-6 ${n <= step ? "bg-white" : "bg-white/25"}`} />
            ))}
          </span>
        </p>
      )}
      {children}
    </div>
  );
}

export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-black font-[family-name:var(--font-nav)] text-white">
      <Shader />
      <div className="relative z-10 h-full overflow-y-auto px-4 sm:px-8">
        <div className="flex min-h-full items-center justify-center py-4">
          <div className="w-full max-w-[31rem]">
            <div
              className="border px-5 py-6 sm:px-9 sm:py-8 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-white"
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
