"use client";

import { motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/atoms/Icon";
import { POP_SPRING, TACTILE_SPRING } from "@/lib/motion/presets";

interface WhatsAppFloatProps {
  phoneNumber: string;
  defaultMessage: string;
}

/**
 * Disparador flotante de WhatsApp. Única excepción circular permitida en la UI.
 * Entra con Pop in amortiguado y pulso sutil de disponibilidad.
 */
export function WhatsAppFloat({
  phoneNumber,
  defaultMessage,
}: WhatsAppFloatProps) {
  const prefersReducedMotion = useReducedMotion();
  const href = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir a Coingenya por WhatsApp"
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.72, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ ...POP_SPRING, delay: 0.4 }}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.07, y: -2 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
      className="fixed right-5 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full! bg-brand-navy text-white transition-colors duration-200 hover:bg-ink"
    >
      {!prefersReducedMotion ? (
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.35, 1.35], opacity: [0.38, 0, 0] }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            repeatDelay: 2.2,
            ease: "easeOut",
          }}
          className="pointer-events-none absolute inset-0 rounded-full bg-brand-navy"
        />
      ) : null}
      <motion.span
        transition={TACTILE_SPRING}
        className="relative z-10 inline-flex items-center justify-center"
      >
        <Icon name="whatsapp" className="h-6 w-6" />
      </motion.span>
    </motion.a>
  );
}
