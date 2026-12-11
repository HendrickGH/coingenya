"use client";

import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { ARCHITECTURAL_EASE, VIEWPORT_ONCE } from "@/lib/motion/presets";

interface RuleProps {
  tone?: "light" | "dark";
  animate?: boolean;
  className?: string;
}

/**
 * Separador lineal sutil con trazado progresivo horizontal (`Line drawing`).
 */
export function Rule({
  tone = "light",
  animate = true,
  className,
}: RuleProps) {
  const prefersReducedMotion = useReducedMotion();
  const disable = !animate || prefersReducedMotion;

  return (
    <motion.hr
      initial={disable ? false : { scaleX: 0, opacity: 0.35 }}
      whileInView={disable ? undefined : { scaleX: 1, opacity: 1 }}
      viewport={disable ? undefined : VIEWPORT_ONCE}
      transition={{ duration: 0.62, ease: ARCHITECTURAL_EASE }}
      className={cx(
        "h-px w-full origin-left border-0",
        tone === "dark" ? "bg-white/15" : "bg-bone-line",
        className,
      )}
    />
  );
}
