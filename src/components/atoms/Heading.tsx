import type { ReactNode } from "react";
import { EditorialText } from "@/components/atoms/EditorialText";
import { cx } from "@/lib/cx";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "p" | "div";
type HeadingSize = "display" | "page" | "xl" | "lg" | "md" | "sm" | "stat";

interface HeadingProps {
  as?: HeadingTag;
  size?: HeadingSize;
  tone?: "light" | "dark";
  children: ReactNode;
  className?: string;
}

const SIZE_CLASSES: Record<HeadingSize, string> = {
  display:
    "font-display text-3xl sm:text-[2.5rem] lg:text-[2.625rem] xl:text-[3.375rem] font-semibold leading-[1.08] tracking-[-0.025em]",
  page:
    "font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.08] tracking-[-0.02em]",
  xl: "font-display text-2xl sm:text-3xl lg:text-[2.375rem] font-semibold leading-[1.12] tracking-[-0.015em]",
  lg: "font-display text-xl sm:text-[1.375rem] lg:text-[1.625rem] font-medium leading-[1.22] tracking-[-0.01em]",
  md: "font-display text-lg sm:text-xl font-medium leading-[1.28]",
  sm: "font-display text-base font-semibold leading-[1.35]",
  stat: "font-display text-3xl sm:text-[2.375rem] font-semibold leading-none tracking-[-0.02em] tabular-nums",
};

/**
 * Primitiva tipográfica para encabezados en `Space Grotesk` con soporte opcional
 * de palabras clave editoriales (`*...*`).
 */
export function Heading({
  as: Tag = "h2",
  size = "xl",
  tone = "light",
  children,
  className,
}: HeadingProps) {
  const rendered =
    typeof children === "string" && children.includes("*") ? (
      <EditorialText text={children} tone={tone} />
    ) : (
      children
    );

  return (
    <Tag className={cx(SIZE_CLASSES[size], "text-balance", className)}>
      {rendered}
    </Tag>
  );
}
