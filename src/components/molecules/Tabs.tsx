"use client";

import { useId } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { TACTILE_SPRING } from "@/lib/motion/presets";

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string> {
  options: TabOption<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Barra de pestañas arquitectónica con subrayado compartido mediante `layoutId` y conteos tabulares.
 */
export function Tabs<T extends string>({
  options,
  activeId,
  onChange,
  ariaLabel,
  className,
}: TabsProps<T>) {
  const groupId = useId();
  const prefersReducedMotion = useReducedMotion();

  return (
    <LayoutGroup id={`tabs-${groupId}`}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cx("flex flex-wrap items-center gap-6 md:gap-8", className)}
      >
        {options.map((tab) => {
          const selected = tab.id === activeId;
          return (
            <motion.button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(tab.id)}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              className={cx(
                "relative inline-flex min-h-[44px] items-center gap-2 pb-1 font-display text-xs uppercase tracking-[0.14em] transition-colors duration-200 cursor-pointer",
                selected
                  ? "font-semibold text-brand-navy"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined ? (
                <span className="tabular-nums text-[11px] text-ink-muted">
                  {String(tab.count).padStart(2, "0")}
                </span>
              ) : null}
              {selected ? (
                <motion.span
                  layoutId={`tab-indicator-${groupId}`}
                  transition={TACTILE_SPRING}
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-brand-navy"
                />
              ) : null}
            </motion.button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
