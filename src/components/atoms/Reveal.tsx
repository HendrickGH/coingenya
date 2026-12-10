"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  buildRevealVariants,
  VIEWPORT_ONCE,
  type RevealVariant,
} from "@/lib/motion/presets";

export interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  trigger?: "inView" | "mount";
  className?: string;
}

export function Reveal({
  children,
  variant = "up",
  delay = 0,
  duration = 0.56,
  trigger = "inView",
  className,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const variants = prefersReducedMotion
    ? undefined
    : buildRevealVariants(variant, delay, duration);

  return (
    <motion.div
      className={className}
      variants={variants}
      initial={prefersReducedMotion ? false : "hidden"}
      animate={
        prefersReducedMotion
          ? undefined
          : trigger === "mount"
            ? "visible"
            : undefined
      }
      whileInView={
        prefersReducedMotion
          ? undefined
          : trigger === "inView"
            ? "visible"
            : undefined
      }
      viewport={trigger === "inView" ? VIEWPORT_ONCE : undefined}
    >
      {children}
    </motion.div>
  );
}
