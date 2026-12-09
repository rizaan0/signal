"use client";

import { useEffect, useRef } from "react";

// Human Delta --hd-border-subtle, composited on white as #ebec ef.
const RULE =
  "color-mix(in srgb, color-mix(in srgb, #182e5f 10%, #efefef) 55%, transparent)";
const GLOW = "0 0 6px #182e5f14";

export function LandingIntro() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (motion.matches) video.pause();
      else void video.play();
    };
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  return (
    <main className="relative flex h-dvh flex-col overflow-hidden bg-white">
      <video
        ref={videoRef}
        className="intro-shader pointer-events-none absolute inset-0 z-0 h-full w-full object-cover"
        src="/shader%20video/shader.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
        <div className="intro-logo flex items-center gap-[0.22em] text-[clamp(2.75rem,6vw,4.5rem)] leading-none text-white">
          <svg
            aria-hidden
            className="h-[1.05em] w-auto"
            fill="currentColor"
            viewBox="0 0 680 829"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M302 0L680 224L680 668L402 829L402 394L18 165Z" />
            <path d="M277 468L277 803L0 635Z" />
          </svg>
          <p className="font-normal tracking-[-0.03em]">Signal</p>
        </div>
      </div>
      <header className="intro-borders relative z-10 h-[68px] shrink-0 overflow-hidden">
        <div
          className="mx-auto flex h-full max-w-[1100px] items-center border-x ps-8 pe-5"
          style={{ borderColor: RULE }}
        >
          <svg
            aria-hidden
            className="h-10 w-auto text-white"
            fill="currentColor"
            viewBox="0 0 680 829"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M302 0L680 224L680 668L402 829L402 394L18 165Z" />
            <path d="M277 468L277 803L0 635Z" />
          </svg>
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
      <div className="pointer-events-none absolute inset-x-0 top-[clamp(calc(50%+7rem),calc(50%+10rem),calc(100%-6.5rem))] z-10">
        <div className="mx-auto flex max-w-[1100px] justify-center px-8">
          <section aria-labelledby="integrates-heading" className="intro-ui flex flex-col items-center gap-3">
            <p id="integrates-heading" className="text-xs leading-4 font-normal text-white/70">
              Integrates with
            </p>
            <ul className="flex items-center gap-8">
              <li>
                <img
                  src="/integrations/gmail.png"
                  alt="Gmail"
                  width={40}
                  height={40}
                  className="size-10"
                />
              </li>
              <li>
                <img
                  src="/integrations/calendar.png"
                  alt="Google Calendar"
                  width={40}
                  height={40}
                  className="size-10"
                />
              </li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
