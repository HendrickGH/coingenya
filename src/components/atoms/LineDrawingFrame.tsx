"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ARCHITECTURAL_EASE, VIEWPORT_ONCE } from "@/lib/motion/presets";
import { cx } from "@/lib/cx";

export interface LineDrawingFrameProps {
  children: ReactNode;
  tone?: "light" | "dark";
  delay?: number;
  className?: string;
}

/**
 * Enmarca cualquier bloque visual con esquinas CAD ortogonales trazadas vía
 * `pathLength` (`Line drawing`) al entrar en pantalla, con refuerzo cromático al hover.
 */
export function LineDrawingFrame({
  children,
  tone = "light",
  delay = 0.08,
  className,
}: LineDrawingFrameProps) {
  const prefersReducedMotion = useReducedMotion();
  const strokeClass =
    tone === "dark"
      ? "stroke-brand-sand/85 group-hover:stroke-brand-sand transition-colors duration-300"
      : "stroke-brand-navy/65 group-hover:stroke-brand-navy transition-colors duration-300";

  return (
    <div className={cx("relative", className)}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
      >
        <motion.path
          d="M 0 14 L 0 0 L 14 0"
          fill="none"
          strokeWidth={1.75}
          vectorEffect="non-scaling-stroke"
          className={strokeClass}
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.7, delay, ease: ARCHITECTURAL_EASE }}
        />
        <motion.path
          d="M 100 86 L 100 100 L 86 100"
          fill="none"
          strokeWidth={1.75}
          vectorEffect="non-scaling-stroke"
          className={strokeClass}
          initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={VIEWPORT_ONCE}
          transition={{
            duration: 0.7,
            delay: delay + 0.12,
            ease: ARCHITECTURAL_EASE,
          }}
        />
      </svg>
    </div>
  );
}
