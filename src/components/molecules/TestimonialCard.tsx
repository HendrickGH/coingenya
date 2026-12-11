"use client";

import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { Rule } from "@/components/atoms/Rule";
import { Text } from "@/components/atoms/Text";
import { ARCHITECTURAL_EASE, VIEWPORT_ONCE } from "@/lib/motion/presets";
import type { TestimonialItem } from "@/types/content";

interface TestimonialCardProps {
  testimonial: TestimonialItem;
  className?: string;
}

/**
 * Tarjeta editorial de testimonio con marca vectorial trazada (`Line drawing`)
 * y soporte explícito cuando espera validación.
 */
export function TestimonialCard({
  testimonial,
  className,
}: TestimonialCardProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <article
      className={cx(
        "flex h-full flex-col justify-between border-t-2 border-brand-bronze/35 bg-ivory p-7 sm:p-8",
        className,
      )}
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <svg
            aria-hidden="true"
            viewBox="0 0 28 20"
            fill="none"
            className="h-5 w-7 text-brand-bronze"
          >
            <motion.path
              d="M2 18V9L8 2M15 18V9L21 2"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="square"
              initial={
                prefersReducedMotion ? false : { pathLength: 0, opacity: 0.3 }
              }
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.75, ease: ARCHITECTURAL_EASE }}
            />
          </svg>

          {testimonial.isPlaceholder ? (
            <span className="inline-block border-l-2 border-brand-bronze bg-canvas px-2.5 py-1 text-xs font-medium tracking-[0.04em] text-brand-bronze">
              Pendiente de validación
            </span>
          ) : null}
        </div>

        <Text as="blockquote" variant="quote" className="text-ink">
          “{testimonial.quote}”
        </Text>
      </div>

      <footer className="mt-8 space-y-2">
        <Rule className="mb-4" />
        <Heading as="p" size="sm" className="text-ink">
          {testimonial.author}
        </Heading>
        <Text variant="sm" className="text-ink-muted">
          {testimonial.role} · {testimonial.company}
        </Text>
        {testimonial.projectRef ? (
          <Text variant="label" className="pt-1 text-brand-navy">
            {testimonial.projectRef}
          </Text>
        ) : null}
      </footer>
    </article>
  );
}
