"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ARCHITECTURAL_EASE } from "@/lib/motion/presets";

export default function RootTemplate({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: ARCHITECTURAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
