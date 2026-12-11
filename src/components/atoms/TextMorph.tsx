"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ARCHITECTURAL_EASE } from "@/lib/motion/presets";
import { stripEditorialMarkup } from "@/lib/typography/editorial-spans";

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
  const cleanText = stripEditorialMarkup(text);

  if (prefersReducedMotion) {
    return <span className={className}>{cleanText}</span>;
  }

  const chars = Array.from(cleanText);

  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={cleanText}
        className={className}
        aria-label={cleanText}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={{
          initial: {},
          animate: {
            transition: { staggerChildren: 0.004 },
          },
          exit: {
            transition: { staggerChildren: 0.003, staggerDirection: -1 },
          },
        }}
      >
        {chars.map((char, idx) => (
          <motion.span
            key={`${idx}-${char}`}
            aria-hidden="true"
            className="inline-block will-change-transform"
            variants={{
              initial: { opacity: 0, y: 4 },
              animate: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.16, ease: ARCHITECTURAL_EASE },
              },
              exit: {
                opacity: 0,
                y: -4,
                transition: { duration: 0.1, ease: ARCHITECTURAL_EASE },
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
