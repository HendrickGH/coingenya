"use client";

import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { ARCHITECTURAL_EASE, VIEWPORT_ONCE } from "@/lib/motion/presets";

export interface AnimatedCheckProps {
  delay?: number;
  className?: string;
}

/**
 * Icono de validación trazado en tiempo real (`Line drawing`) vía `pathLength`.
 */
export function AnimatedCheck({ delay = 0.08, className }: AnimatedCheckProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className={cx("h-4 w-4 shrink-0 text-brand-navy", className)}
    >
      <motion.path
        d="M3 8.5L6.5 12L13 4.5"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="square"
        strokeLinejoin="miter"
        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.45, delay, ease: ARCHITECTURAL_EASE }}
      />
    </svg>
  );
}
