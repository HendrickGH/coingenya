"use client";

import { cx } from "@/lib/cx";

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
 * Barra de pestañas arquitectónica sin bordes ni cápsulas, con conteos tabulares.
 */
export function Tabs<T extends string>({
  options,
  activeId,
  onChange,
  ariaLabel,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cx("flex flex-wrap items-center gap-6 md:gap-8", className)}
    >
      {options.map((tab) => {
        const selected = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cx(
              "inline-flex min-h-[44px] items-center gap-2 font-display text-xs uppercase tracking-[0.14em] transition-colors duration-200 cursor-pointer",
              selected
                ? "font-semibold text-brand-navy underline decoration-brand-navy decoration-2 underline-offset-8"
                : "text-ink-muted hover:text-ink",
            )}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined ? (
              <span className="tabular-nums text-[11px] text-ink-muted">
                {String(tab.count).padStart(2, "0")}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
