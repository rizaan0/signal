"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";

const SHADER_SRC = "/shader%20video/shader.mp4";
const LOOP_FADE_S = 0.8;
const SHADER_ROUTES = new Set(["/", "/login", "/register", "/privacy", "/terms"]);

export function SceneShader() {
  const pathname = usePathname();
  const visible = SHADER_ROUTES.has(pathname);
  const [hold, setHold] = useState(visible);
  const leadingRef = useRef<HTMLVideoElement>(null);
  const trailingRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (visible) setHold(true);
  }, [visible]);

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
      if (motion.matches || !SHADER_ROUTES.has(window.location.pathname)) {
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
  }, [hold]);

  useEffect(() => {
    const leading = leadingRef.current;
    const trailing = trailingRef.current;
    if (!leading || !trailing) return;
    if (!visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      leading.pause();
      trailing.pause();
      return;
    }
    const active = leading.style.opacity === "1" ? leading : trailing;
    void active.play();
  }, [visible]);

  if (!hold) return null;

  return (
    <div
      className={`intro-shader pointer-events-none fixed inset-0 z-0${visible ? "" : " hidden"}`}
      aria-hidden
    >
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
