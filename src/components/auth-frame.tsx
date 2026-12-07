import type { ReactNode } from "react";
import { authSerif } from "@/components/auth-font";

export const authButtonClass =
  "flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#5eb8ff] to-[#1a8ef2] text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] transition-opacity disabled:opacity-60";

export function AuthWordmark() {
  return <p className="text-[15px] tracking-[-0.01em] text-[#2a2a2a]">Signal</p>;
}

export function AuthTitle({
  children,
  className = "mt-10",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={`${authSerif.className} text-[2.5rem] leading-[1.15] font-normal tracking-[-0.03em] text-[#171717] ${className}`}
    >
      {children}
    </h1>
  );
}

export function AuthDots({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-2 text-[13px] leading-5 text-[#6f6f6f]">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#3aa0f5]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function AuthFrame({
  panel,
  children,
}: {
  panel: "autopilot" | "summarize" | "sky";
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh bg-white text-[#1a1a1a] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex items-center justify-center px-8 py-16 sm:px-14">
        <div className="w-full max-w-[400px]">{children}</div>
      </div>
      <div className="relative min-h-72 p-3 lg:min-h-0 lg:p-4">
        <div className="relative h-full min-h-72 overflow-hidden rounded-[28px] lg:absolute lg:inset-4 lg:min-h-0">
          <img
            src="/auth-sky.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          {panel === "autopilot" ? (
            <p
              className={`${authSerif.className} absolute top-8 left-8 max-w-[240px] text-[2.35rem] leading-[1.15] font-normal tracking-[-0.03em] text-white sm:top-10 sm:left-10 sm:max-w-[280px] sm:text-[2.6rem]`}
            >
              Your inbox, on autopilot.
            </p>
          ) : null}
          {panel === "summarize" ? (
            <div className="absolute inset-0 flex items-center justify-center px-8">
              <div className="flex w-full max-w-[380px] items-center rounded-full bg-white py-2 pr-2 pl-5 shadow-[0_12px_40px_rgba(16,70,120,0.18)]">
                <span className="flex-1 text-sm text-[#5c5c5c]">Summarize</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2a2a2a] text-white">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
                    <path
                      d="M8 12.5V3.5M8 3.5 4.2 7.3M8 3.5l3.8 3.8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
