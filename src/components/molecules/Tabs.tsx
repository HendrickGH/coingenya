"use client";

import { useId, useRef, type KeyboardEvent } from "react";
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
 * Barra de pestañas arquitectónica con subrayado compartido mediante `layoutId`,
 * conteos tabulares y navegación por teclado WAI-ARIA (`ArrowLeft`/`ArrowRight`/`Home`/`End`).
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
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (options.length <= 1) return;

    let nextIdx: number | null = null;
    if (event.key === "ArrowRight") {
      nextIdx = (idx + 1) % options.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (idx - 1 + options.length) % options.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = options.length - 1;
    }

    if (nextIdx !== null) {
      event.preventDefault();
      const target = options[nextIdx];
      onChange(target.id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <LayoutGroup id={`tabs-${groupId}`}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={cx("flex flex-wrap items-center gap-6 md:gap-8", className)}
      >
        {options.map((tab, idx) => {
          const selected = tab.id === activeId;
          return (
            <motion.button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              className={cx(
                "relative inline-flex min-h-[44px] items-center gap-2 pb-1 font-display text-xs font-medium uppercase tracking-[0.14em] transition-colors duration-200 cursor-pointer",
                selected
                  ? "text-brand-navy"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined ? (
                <span
                  className={cx(
                    "tabular-nums text-xs",
                    selected ? "text-brand-bronze" : "text-ink-muted",
                  )}
                >
                  {tab.count}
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
