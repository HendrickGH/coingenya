"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/atoms/Icon";
import { OVERSHOOT_POP_SPRING, TACTILE_SPRING } from "@/lib/motion/presets";

interface WhatsAppFloatProps {
  phoneNumber: string;
  defaultMessage: string;
}

/**
 * Disparador flotante de WhatsApp con Pop in amortiguado, deriva Float,
 * doble anillo Pulse y micro-Rubber-banding al arrastrar.
 */
export function WhatsAppFloat({
  phoneNumber,
  defaultMessage,
}: WhatsAppFloatProps) {
  const prefersReducedMotion = useReducedMotion();
  const draggedRef = useRef(false);
  const href = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.65, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ ...OVERSHOOT_POP_SPRING, delay: 0.35 }}
      className="fixed right-5 bottom-5 z-40"
    >
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir a Coingenya por WhatsApp"
        drag={!prefersReducedMotion}
        dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
        dragElastic={0.35}
        dragSnapToOrigin
        onDragStart={() => {
          draggedRef.current = true;
        }}
        onDragEnd={() => {
          window.setTimeout(() => {
            draggedRef.current = false;
          }, 80);
        }}
        onClick={(e) => {
          if (draggedRef.current) {
            e.preventDefault();
          }
        }}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                y: [0, -5, 0],
                transition: {
                  duration: 3.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              }
        }
        whileHover={prefersReducedMotion ? undefined : { scale: 1.09, y: -3 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
        transition={TACTILE_SPRING}
        className="relative inline-flex h-14 w-14 items-center justify-center rounded-full! bg-brand-navy text-white transition-colors duration-200 hover:bg-ink"
      >
        {!prefersReducedMotion ? (
          <>
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.42, 1.42], opacity: [0.36, 0, 0] }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                repeatDelay: 1.8,
                ease: "easeOut",
              }}
              className="pointer-events-none absolute inset-0 rounded-full bg-brand-navy"
            />
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.25, 1.25], opacity: [0.28, 0, 0] }}
              transition={{
                duration: 2.5,
                delay: 0.35,
                repeat: Infinity,
                repeatDelay: 1.8,
                ease: "easeOut",
              }}
              className="pointer-events-none absolute inset-0 rounded-full bg-brand-sand"
            />
          </>
        ) : null}

        <span className="relative z-10 inline-flex items-center justify-center">
          <Icon name="whatsapp" className="h-6 w-6" />
        </span>
      </motion.a>
    </motion.div>
  );
}
