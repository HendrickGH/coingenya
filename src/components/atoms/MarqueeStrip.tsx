"use client";

import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";

export interface MarqueeStripProps {
  children: ReactNode;
  speedSeconds?: number;
  className?: string;
  trackClassName?: string;
}

/**
 * Banda infinita horizontal (`Marquee`) acelerada por GPU, pausable al hover
 * y desactivada automáticamente ante `prefers-reduced-motion`.
 */
export function MarqueeStrip({
  children,
  speedSeconds = 30,
  className,
  trackClassName,
}: MarqueeStripProps) {
  return (
    <div
      className={cx(
        "group relative w-full overflow-hidden",
        className,
      )}
    >
      <div
        style={{ "--marquee-duration": `${speedSeconds}s` } as CSSProperties}
        className={cx(
          "animate-marquee flex w-max items-center will-change-transform",
          trackClassName,
        )}
      >
        <div className="flex shrink-0 items-center gap-4 pr-4">{children}</div>
        <div aria-hidden="true" className="flex shrink-0 items-center gap-4 pr-4">
          {children}
        </div>
      </div>
    </div>
  );
}
