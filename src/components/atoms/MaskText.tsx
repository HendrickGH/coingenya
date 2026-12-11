"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { ARCHITECTURAL_EASE, VIEWPORT_ONCE } from "@/lib/motion/presets";

export interface MaskTextProps {
  text: string;
  trigger?: "inView" | "mount";
  delay?: number;
  stagger?: number;
  className?: string;
}

const wordVariants: Variants = {
  hidden: {
    opacity: 0,
    y: "105%",
    filter: "blur(5px)",
  },
  visible: {
    opacity: 1,
    y: "0%",
    filter: "blur(0px)",
    transition: {
      duration: 0.56,
      ease: ARCHITECTURAL_EASE,
    },
  },
};

/**
 * Revela titulares palabra por palabra desde una máscara ortogonal con suavizado
 * `Blur` inicial (`Mask` + `Reveal`).
 */
export function MaskText({
  text,
  trigger = "inView",
  delay = 0,
  stagger = 0.032,
  className,
}: MaskTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.trim().split(/\s+/);

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <motion.span
      className={className}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
      initial="hidden"
      animate={trigger === "mount" ? "visible" : undefined}
      whileInView={trigger === "inView" ? "visible" : undefined}
      viewport={trigger === "inView" ? VIEWPORT_ONCE : undefined}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`}>
          <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]">
            <motion.span
              className="inline-block will-change-transform"
              variants={wordVariants}
            >
              {word}
            </motion.span>
          </span>
          {idx < words.length - 1 ? " " : ""}
        </span>
      ))}
    </motion.span>
  );
}
