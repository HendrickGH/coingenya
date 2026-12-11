"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { ARCHITECTURAL_EASE, SHAKE_WIGGLE_ANIMATE } from "@/lib/motion/presets";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Envoltorio accesible de campo de formulario con alerta animada
 * (`Shake / Wiggle`) cuando hay error de validación.
 */
export function FormField({
  id,
  label,
  required = false,
  error,
  children,
  className,
}: FormFieldProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className={cx("space-y-2", className)}>
      <label
        htmlFor={id}
        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
      >
        {label}
        {required ? (
          <span className="ml-1 text-brand-navy" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      <AnimatePresence mode="wait">
        {error ? (
          <motion.p
            id={`${id}-error`}
            key={error}
            role="alert"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, ...SHAKE_WIGGLE_ANIMATE }
            }
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
            className="text-xs font-medium text-red-700"
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
