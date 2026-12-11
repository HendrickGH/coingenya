import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

type TextVariant =
  | "lede"
  | "lg"
  | "base"
  | "sm"
  | "eyebrow"
  | "label"
  | "quote";

interface TextProps {
  as?: "p" | "span" | "div" | "blockquote";
  variant?: TextVariant;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<TextVariant, string> = {
  lede: "text-base sm:text-lg leading-relaxed max-w-[62ch]",
  lg: "text-base leading-relaxed",
  base: "text-base leading-relaxed",
  sm: "text-sm leading-relaxed",
  eyebrow:
    "font-display text-xs uppercase tracking-[0.2em] font-semibold",
  label:
    "font-display text-xs uppercase tracking-[0.16em] font-semibold tabular-nums",
  quote: "font-editorial text-lg sm:text-xl leading-[1.6]",
};

/**
 * Primitiva tipográfica para cuerpo (`Inter`), etiquetas (`Space Grotesk`) y citas (`Newsreader`)
 * con piso estricto de accesibilidad de `12px`.
 */
export function Text({
  as: Tag = "p",
  variant = "base",
  children,
  className,
}: TextProps) {
  return <Tag className={cx(VARIANT_CLASSES[variant], className)}>{children}</Tag>;
}
