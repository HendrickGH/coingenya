import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

type TextVariant = "lede" | "lg" | "base" | "sm" | "eyebrow" | "label";

interface TextProps {
  as?: "p" | "span" | "div" | "blockquote";
  variant?: TextVariant;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<TextVariant, string> = {
  lede: "text-base sm:text-lg leading-relaxed max-w-[62ch]",
  lg: "text-base leading-relaxed",
  base: "text-sm sm:text-[15px] leading-relaxed",
  sm: "text-xs sm:text-[13px] leading-relaxed",
  eyebrow:
    "font-display text-xs uppercase tracking-[0.2em] font-semibold",
  label:
    "text-[11px] uppercase tracking-[0.14em] font-semibold tabular-nums",
};

/**
 * Primitiva tipográfica para cuerpo y etiquetas en `Inter`.
 */
export function Text({
  as: Tag = "p",
  variant = "base",
  children,
  className,
}: TextProps) {
  return <Tag className={cx(VARIANT_CLASSES[variant], className)}>{children}</Tag>;
}
