"use client";

import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Text } from "@/components/atoms/Text";
import { TACTILE_SPRING } from "@/lib/motion/presets";
import type { MethodologyStep } from "@/types/content";

interface ProcessStepCardProps {
  step: MethodologyStep;
  active?: boolean;
  layoutId?: string;
  onActivate?: () => void;
  className?: string;
}

/**
 * Unidad individual de metodología (`01..N`) usada dentro del Pinned Scrollytelling,
 * con barra activa compartida mediante `layoutId` y respuesta táctil.
 */
export function ProcessStepCard({
  step,
  active = false,
  layoutId,
  onActivate,
  className,
}: ProcessStepCardProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      onClick={onActivate}
      whileHover={
        onActivate && !prefersReducedMotion ? { x: 4 } : undefined
      }
      whileTap={
        onActivate && !prefersReducedMotion ? { scale: 0.99 } : undefined
      }
      transition={TACTILE_SPRING}
      className={cx(
        "relative p-6 sm:p-8 transition-colors duration-300",
        active
          ? "bg-canvas text-ink"
          : "bg-bone/70 text-ink-muted hover:bg-canvas/70",
        onActivate && "cursor-pointer",
        className,
      )}
    >
      {active ? (
        layoutId ? (
          <motion.span
            layoutId={layoutId}
            transition={TACTILE_SPRING}
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[3px] bg-brand-navy"
          />
        ) : (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[3px] bg-brand-navy"
          />
        )
      ) : null}

      <div className="flex items-baseline gap-4">
        <span
          className={cx(
            "font-display text-2xl font-semibold tabular-nums transition-colors duration-300 sm:text-3xl",
            active ? "text-brand-navy" : "text-brand-sand-muted",
          )}
        >
          {step.stepNumber}
        </span>
        <Text
          as="span"
          variant="label"
          className={active ? "text-brand-navy" : "text-ink-muted"}
        >
          {step.eyebrow}
        </Text>
      </div>

      <Heading
        as="h3"
        size="lg"
        className={cx("mt-3", active ? "text-ink" : "text-ink/80")}
      >
        {step.title}
      </Heading>

      <Text
        variant="base"
        className={cx("mt-3", active ? "text-ink-muted" : "text-ink-muted/85")}
      >
        {step.description}
      </Text>

      {step.deliverables.length > 0 ? (
        <ul className="mt-5 space-y-2">
          {step.deliverables.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-xs sm:text-[13px] text-ink"
            >
              <Icon
                name="check"
                className="mt-0.5 h-3.5 w-3.5 text-brand-navy"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </motion.div>
  );
}
