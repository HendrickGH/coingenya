import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

type HeadingTag = "h1" | "h2" | "h3" | "h4";
type HeadingSize = "display" | "xl" | "lg" | "md" | "sm";

interface HeadingProps {
  as?: HeadingTag;
  size?: HeadingSize;
  children: ReactNode;
  className?: string;
}

const SIZE_CLASSES: Record<HeadingSize, string> = {
  display:
    "font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.05] tracking-[-0.02em]",
  xl: "font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.1] tracking-[-0.015em]",
  lg: "font-display text-xl sm:text-2xl lg:text-[1.875rem] font-medium leading-[1.2] tracking-[-0.01em]",
  md: "font-display text-lg sm:text-xl font-medium leading-[1.25]",
  sm: "font-display text-base font-semibold leading-[1.3]",
};

/**
 * Primitiva tipográfica para encabezados en `Space Grotesk`.
 */
export function Heading({
  as: Tag = "h2",
  size = "xl",
  children,
  className,
}: HeadingProps) {
  return (
    <Tag className={cx(SIZE_CLASSES[size], "text-balance", className)}>
      {children}
    </Tag>
  );
}
