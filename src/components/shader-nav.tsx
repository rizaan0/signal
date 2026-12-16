"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const linkClass =
  "inline-flex h-10 items-center font-normal whitespace-nowrap text-white transition-opacity hover:opacity-70";

let leaving = false;

export function leaveScreen(router: { push: (href: string) => void }, href: string) {
  if (leaving) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    router.push(href);
    return;
  }
  leaving = true;
  const root = document.documentElement;
  root.dataset.screenLeave = "";
  let started = false;
  const finish = () => {
    if (started) return;
    started = true;
    root.removeEventListener("animationend", onEnd);
    router.push(href);
    window.setTimeout(() => {
      leaving = false;
    }, 0);
  };
  const onEnd = (event: AnimationEvent) => {
    if (event.animationName === "screen-leave") finish();
  };
  root.addEventListener("animationend", onEnd);
  window.setTimeout(finish, 700);
}

export function ShaderLink({
  href,
  children,
  className = linkClass,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const path = href.split("#")[0] || "/";
  const current = path === pathname;

  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={className}
      onClick={(event) => {
        if (current) return;
        event.preventDefault();
        leaveScreen(router, href);
      }}
    >
      {children}
    </Link>
  );
}

function GetStarted() {
  const router = useRouter();
  const [href, setHref] = useState("/register");
  const resolved = useRef(false);
  const lookup = useRef<Promise<boolean> | null>(null);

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
          leaveScreen(router, href);
          return;
        }
        void session().then((signedIn) => {
          leaveScreen(router, signedIn ? "/chat" : "/register");
        });
      }}
    >
      Get started
    </Link>
  );
}

export function ShaderNav() {
  return (
    <>
      <ShaderLink href="/">Home</ShaderLink>
      <ShaderLink href="/#features">Features</ShaderLink>
      <ShaderLink href="/privacy">Privacy</ShaderLink>
      <ShaderLink href="/terms">Terms</ShaderLink>
      <GetStarted />
    </>
  );
}

