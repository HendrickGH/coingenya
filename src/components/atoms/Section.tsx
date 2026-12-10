import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type SectionTone = "canvas" | "bone" | "ink";
export type SectionDensity = "default" | "compact";

interface SectionProps {
  id?: string;
  tone?: SectionTone;
  density?: SectionDensity;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<SectionTone, string> = {
  canvas: "bg-canvas text-ink",
  bone: "bg-bone text-ink",
  ink: "bg-ink text-canvas",
};

const DENSITY_CLASSES: Record<SectionDensity, string> = {
  default: "py-20 md:py-28 lg:py-32",
  compact: "py-12 md:py-16 lg:py-20",
};

/**
 * Sección estructural con alternancia tonal (`canvas` / `bone` / `ink`) y ritmo vertical uniforme.
 */
export function Section({
  id,
  tone = "canvas",
  density = "default",
  children,
  className,
}: SectionProps) {
  return (
    <section
      id={id}
      className={cx(
        TONE_CLASSES[tone],
        DENSITY_CLASSES[density],
        "relative",
        className,
      )}
    >
      {children}
    </section>
  );
}
