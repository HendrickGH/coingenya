"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";

interface NumberTickerProps {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/**
 * Contador numérico animado (`Number ticker`) con dígitos tabulares y soporte
 * estricto para `prefers-reduced-motion`.
 */
export function NumberTicker({
  value,
  prefix = "",
  suffix = "",
  className,
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(value);

  useEffect(() => {
    if (reduceMotion || !inView) {
      return;
    }

    const duration = 850;
    const baseline = Math.round(value * 0.35);
    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayValue(Math.round(baseline + (value - baseline) * eased));

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, reduceMotion, value]);

  const rendered = reduceMotion || !inView ? value : displayValue;
  const formatted = new Intl.NumberFormat("es-MX").format(rendered);

  return (
    <span ref={ref} className={cx("font-display tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
