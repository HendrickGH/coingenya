"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { AnimatedCheck } from "@/components/atoms/AnimatedCheck";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Text } from "@/components/atoms/Text";
import { ARCHITECTURAL_EASE, TACTILE_SPRING } from "@/lib/motion/presets";
import type { MethodologyStep } from "@/types/content";

interface ProcessStepCardProps {
  step: MethodologyStep;
  active?: boolean;
  layoutId?: string;
  onActivate?: () => void;
  className?: string;
}

/**
 * Unidad individual de metodología (`01..N`) con marcador `layoutId`,
 * checks vectoriales (`Line drawing`) y Accordion / Collapse para entregables.
 */
export function ProcessStepCard({
  step,
  active = false,
  layoutId,
  onActivate,
  className,
}: ProcessStepCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [manualToggle, setManualToggle] = useState(false);
  const isOpen = active || manualToggle;

  const handleClick = () => {
    setManualToggle((prev) => !prev);
    onActivate?.();
  };

  return (
    <motion.div
      onClick={handleClick}
      whileHover={prefersReducedMotion ? undefined : { x: 4 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.992 }}
      transition={TACTILE_SPRING}
      className={cx(
        "relative p-6 sm:p-8 transition-colors duration-300 cursor-pointer",
        active
          ? "bg-canvas text-ink"
          : "bg-bone/70 text-ink-muted hover:bg-canvas/75",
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

      <div className="flex items-center justify-between gap-4">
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

        {step.deliverables.length > 0 ? (
          <motion.span
            aria-hidden="true"
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.25, ease: ARCHITECTURAL_EASE }}
            className="inline-flex h-7 w-7 items-center justify-center text-ink-muted"
          >
            <Icon name="chevron-down" className="h-4 w-4" />
          </motion.span>
        ) : null}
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

      <AnimatePresence initial={false}>
        {isOpen && step.deliverables.length > 0 ? (
          <motion.ul
            key="deliverables"
            initial={
              prefersReducedMotion
                ? false
                : { height: 0, opacity: 0 }
            }
            animate={{ height: "auto", opacity: 1 }}
            exit={
              prefersReducedMotion
                ? undefined
                : { height: 0, opacity: 0 }
            }
            transition={{ duration: 0.34, ease: ARCHITECTURAL_EASE }}
            className="overflow-hidden"
          >
            <div className="mt-5 space-y-2 border-t border-bone-line/70 pt-4">
              {step.deliverables.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs sm:text-[13px] text-ink"
                >
                  <AnimatedCheck delay={0.05 * idx} className="mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </div>
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
