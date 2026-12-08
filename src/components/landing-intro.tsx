"use client";

import { useEffect, useRef, useState } from "react";
import CursorsCard from "@/components/cursors/card";
import OrbitCard from "@/components/orbit/card";

const SPIN_MS = 2220;
const ZOOM_MS = 1280;

type Phase = "globe" | "zoom" | "card";

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function clamp01(t: number) {
  return Math.max(0, Math.min(1, t));
}

export function LandingIntro() {
  const [phase, setPhase] = useState<Phase>("globe");
  const globeRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("card");
      return;
    }
    const zoom = window.setTimeout(() => setPhase("zoom"), SPIN_MS);
    return () => window.clearTimeout(zoom);
  }, []);

  useEffect(() => {
    if (phase !== "zoom") return;
    const start = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const t = clamp01((now - start) / ZOOM_MS);
      const e = easeInOut(t);
      const globe = globeRef.current;
      const halo = haloRef.current;
      const veil = veilRef.current;
      const card = cardRef.current;

      if (globe) {
        globe.style.transform = `scale(${1 + 7.2 * e})`;
        globe.style.opacity = String(1 - clamp01((t - 0.34) / 0.28));
      }
      if (halo) {
        const bloom = 0.08 + 0.08 * clamp01(t / 0.4);
        const fade = 1 - clamp01((t - 0.72) / 0.28);
        halo.style.transform = `translate(-50%, -50%) scale(${1 + 1.4 * e})`;
        halo.style.opacity = String(bloom * fade);
      }
      if (veil) {
        const cover = clamp01((t - 0.28) / 0.34);
        const clear = clamp01((t - 0.7) / 0.3);
        veil.style.transform = `scale(${0.35 + 2.4 * e})`;
        veil.style.opacity = String(cover * (1 - clear));
      }
      if (card) {
        card.style.opacity = String(clamp01((t - 0.6) / 0.26));
      }

      if (t < 1) raf = requestAnimationFrame(frame);
      else setPhase("card");
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  return (
    <main className="relative h-dvh overflow-hidden bg-[#fdfdfd]">
      <div
        ref={cardRef}
        className="absolute inset-0"
        style={{ opacity: phase === "card" ? 1 : 0 }}
      >
        {phase !== "globe" ? <CursorsCard /> : null}
      </div>

      {phase !== "card" ? (
        <>
          <div
            ref={globeRef}
            className="absolute inset-0"
            style={{
              pointerEvents: phase === "globe" ? "auto" : "none",
              transformOrigin: "center center",
            }}
          >
            <OrbitCard />
          </div>
          <div
            ref={haloRef}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 size-[min(14vw,120px)]"
            style={{
              opacity: 0.08,
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, rgba(253,253,253,0) 0% 46%, rgba(119,40,219,0.08) 64%, rgba(253,253,253,0) 82%)",
              filter: "blur(16px)",
            }}
          />
          <div
            ref={veilRef}
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              opacity: 0,
              transform: "scale(0.18)",
              transformOrigin: "center center",
              background:
                "radial-gradient(circle at center, #fdfdfd 0%, #f7f6f8 34%, rgba(253,253,253,0.96) 56%, rgba(253,253,253,0) 72%)",
            }}
          />
        </>
      ) : null}
    </main>
  );
}
