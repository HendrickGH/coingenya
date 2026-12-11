"use client";

import { useId } from "react";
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
  expanded?: boolean;
  layoutId?: string;
  onToggle?: () => void;
  className?: string;
}

/**
 * Unidad individual de metodología (`01..N`) con marcador `layoutId`,
 * checks vectoriales (`Line drawing`), botón accesible con `aria-expanded`
 * y Accordion / Collapse para entregables.
 */
export function ProcessStepCard({
  step,
  active = false,
  expanded = false,
  layoutId,
  onToggle,
  className,
}: ProcessStepCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const deliverablesId = useId();
  const hasDeliverables = step.deliverables.length > 0;
  const isOpen = expanded && hasDeliverables;

  return (
    <motion.article
      whileHover={prefersReducedMotion ? undefined : { x: 4 }}
      transition={TACTILE_SPRING}
      className={cx(
        "relative p-6 sm:p-8 transition-colors duration-300 active:scale-[0.992] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-navy has-[:focus-visible]:outline-offset-4",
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
        <div className="flex items-center gap-4">
          <span
            className={cx(
              "font-editorial italic text-3xl leading-none tabular-nums transition-colors duration-300 sm:text-[2.25rem]",
              active ? "text-brand-navy" : "text-brand-bronze",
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

        {hasDeliverables ? (
          <motion.span
            aria-hidden="true"
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.25, ease: ARCHITECTURAL_EASE }}
            className="inline-flex h-9 w-9 items-center justify-center text-ink-muted"
          >
            <Icon name="chevron-down" className="h-4 w-4" />
          </motion.span>
        ) : null}
      </div>

      <Heading
        as="h3"
        size="lg"
        className={cx("mt-3.5", active ? "text-ink" : "text-ink/85")}
      >
        <button
          type="button"
          aria-expanded={hasDeliverables ? isOpen : undefined}
          aria-controls={hasDeliverables ? deliverablesId : undefined}
          onClick={onToggle}
          className="text-left focus:outline-none after:absolute after:inset-0 after:z-10 cursor-pointer"
        >
          {step.title}
        </button>
      </Heading>

      <Text
        variant="sm"
        className={cx("mt-3", active ? "text-ink-muted" : "text-ink-muted/85")}
      >
        {step.description}
      </Text>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.ul
            id={deliverablesId}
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
            <div className="mt-5 space-y-2.5 border-t border-bone-line/70 pt-4">
              {step.deliverables.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
                >
                  <AnimatedCheck delay={0.05 * idx} className="mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </div>
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </motion.article>
  );
}
