"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  liquidEnter,
  liquidIdle,
  liquidLeave,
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

  return (
    <AnimatePresence mode={mode} initial={false}>
      <motion.div
        key={id}
        className={className}
        initial={reduceMotion ? false : liquidEnter}
        animate={liquidIdle}
        exit={
          reduceMotion
            ? { opacity: 0, transition: liquidReducedTransition }
            : liquidLeave
        }
        transition={transition}
        style={{ transformOrigin: "50% 50%" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
