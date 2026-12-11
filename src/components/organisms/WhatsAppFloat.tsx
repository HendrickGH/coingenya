"use client";

import { motion, useReducedMotion } from "motion/react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { Icon } from "@/components/atoms/Icon";
import { OVERSHOOT_POP_SPRING, TACTILE_SPRING } from "@/lib/motion/presets";

interface WhatsAppFloatProps {
  phoneNumber: string;
  defaultMessage: string;
}

/**
 * Disparador flotante sobrio de WhatsApp sin pulsos continuos, con respuesta táctil al hover y tap.
 */
export function WhatsAppFloat({
  phoneNumber,
  defaultMessage,
}: WhatsAppFloatProps) {
  const prefersReducedMotion = useReducedMotion();
  const href = buildWhatsAppUrl(phoneNumber, defaultMessage);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.75, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ ...OVERSHOOT_POP_SPRING, delay: 0.25 }}
      className="fixed right-5 bottom-5 z-40"
    >
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir a Coingenya por WhatsApp"
        whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        transition={TACTILE_SPRING}
        className="inline-flex h-14 w-14 items-center justify-center rounded-full! bg-brand-navy text-white transition-colors duration-200 hover:bg-ink"
      >
        <Icon name="whatsapp" className="h-6 w-6" />
      </motion.a>
    </motion.div>
  );
}
