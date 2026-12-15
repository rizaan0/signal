"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { createContext, startTransition, useContext, useState, type ReactNode } from "react";

const AuthNavigation = createContext<((href: string) => void) | null>(null);

export function useAuthNavigation() {
  return useContext(AuthNavigation);
}

export function AuthSwap({ children }: { children: ReactNode }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [destination, setDestination] = useState<string | null>(null);

  return (
    <AuthNavigation.Provider value={reduce ? null : setDestination}>
      <motion.div
        className="flex flex-1 flex-col"
        variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
        initial={reduce ? false : "hidden"}
        animate={destination ? "hidden" : "visible"}
        transition={{ duration: reduce ? 0 : destination ? 0.3 : 0.5, ease: "easeInOut" }}
        inert={!!destination}
        onAnimationComplete={(target) => {
          if (!destination || target !== "hidden") return;
          // Commit the fade-in with the new route, even when its server response takes time.
          startTransition(() => {
            router.push(destination, { scroll: false });
            setDestination(null);
          });
        }}
      >
        {children}
      </motion.div>
    </AuthNavigation.Provider>
  );
}
