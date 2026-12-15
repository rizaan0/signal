"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  liquidMorphTransition,
  liquidReducedTransition,
} from "@/lib/liquid-motion";

export function LiquidPresence({
  id,
  children,
  className,
  mode = "wait",
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
  mode?: "sync" | "wait" | "popLayout";
}) {
  const reduceMotion = useReducedMotion();
  const transition = reduceMotion ? liquidReducedTransition : liquidMorphTransition;
  const shown = useRef<string | null>(null);
  const first = shown.current === null;
  useEffect(() => {
    shown.current = id;
  }, [id]);

  return (
    <AnimatePresence mode={mode} initial={false}>
      <motion.div
        key={id}
        className={className}
        initial={first || reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition }}
        transition={transition}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
