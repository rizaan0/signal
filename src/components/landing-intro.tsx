"use client";

import { useLayoutEffect, useRef } from "react";
import CursorsCard from "@/components/cursors/card";

// Human Delta --hd-border-subtle, composited on white as #ebec ef.
const RULE =
  "color-mix(in srgb, color-mix(in srgb, #182e5f 10%, #efefef) 55%, transparent)";
const GLOW = "0 0 6px #182e5f14";

export function LandingIntro() {
  const slot = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = slot.current;
    if (!el) return;

    const align = () => {
      const word = [...el.querySelectorAll("span")].find(
        (node) => getComputedStyle(node).zIndex === "10",
      );
      if (!word) return;
      const shift = (el.clientWidth - word.getBoundingClientRect().width) / 2;
      el.style.marginInlineStart = `${-shift}px`;
    };

    align();
    const observer = new ResizeObserver(align);
    observer.observe(el);
    const mutations = new MutationObserver(align);
    mutations.observe(el, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-white">
      <header className="relative h-[68px] shrink-0 overflow-hidden">
        <div
          className="mx-auto flex h-full max-w-[1100px] items-center border-x px-5 py-4"
          style={{ borderColor: RULE }}
        >
          <div ref={slot} className="h-full w-[200px]">
            <CursorsCard />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-px" style={{ background: RULE }} />
      </header>
      <div className="relative min-h-0 flex-1">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-6 w-px md:left-16"
          style={{ background: RULE, boxShadow: GLOW }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-6 w-px md:right-16"
          style={{ background: RULE, boxShadow: GLOW }}
        />
        <div className="mx-auto flex h-full max-w-[1100px] items-center justify-center px-8">
          <section aria-labelledby="integrates-heading" className="flex flex-col items-center">
            <p id="integrates-heading" className="text-sm leading-5 text-secondary">
              Integrates with
            </p>
            <ul className="mt-6 flex items-center gap-12 sm:gap-16">
              <li>
                <img
                  src="/integrations/gmail.png"
                  alt="Gmail"
                  width={72}
                  height={72}
                  className="size-16 sm:size-[72px]"
                />
              </li>
              <li>
                <img
                  src="/integrations/calendar.png"
                  alt="Google Calendar"
                  width={72}
                  height={72}
                  className="size-16 sm:size-[72px]"
                />
              </li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
