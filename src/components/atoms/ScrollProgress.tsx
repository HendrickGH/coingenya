"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { cx } from "@/lib/cx";

export interface ScrollProgressProps {
  className?: string;
}

export function ScrollProgress({ className }: ScrollProgressProps) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className={cx(
        "pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-forest will-change-transform",
        prefersReducedMotion && "hidden",
        className,
      )}
      style={{ scaleX }}
    />
  );
}
