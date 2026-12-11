"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ARCHITECTURAL_EASE } from "@/lib/motion/presets";

export interface TextMorphProps {
  text: string;
  className?: string;
}

/**
 * Alterna etiquetas activas carácter por carácter (`Text morph`) manteniendo
 * fluidez y respeto por `prefers-reduced-motion`.
 */
export function TextMorph({ text, className }: TextMorphProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  const chars = Array.from(text);

  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={text}
        className={className}
        aria-label={text}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={{
          initial: {},
          animate: {
            transition: { staggerChildren: 0.012 },
          },
          exit: {
            transition: { staggerChildren: 0.008, staggerDirection: -1 },
          },
        }}
      >
        {chars.map((char, idx) => (
          <motion.span
            key={`${idx}-${char}`}
            aria-hidden="true"
            className="inline-block will-change-transform"
            variants={{
              initial: { opacity: 0, y: 7, filter: "blur(4px)" },
              animate: {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                transition: { duration: 0.24, ease: ARCHITECTURAL_EASE },
              },
              exit: {
                opacity: 0,
                y: -6,
                filter: "blur(3px)",
                transition: { duration: 0.14, ease: ARCHITECTURAL_EASE },
              },
            }}
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </motion.span>
    </AnimatePresence>
  );
}
