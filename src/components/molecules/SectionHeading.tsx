import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { MaskText } from "@/components/atoms/MaskText";
import { Reveal } from "@/components/atoms/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { Text } from "@/components/atoms/Text";

interface SectionHeadingProps {
  eyebrow?: string;
  heading: string;
  body?: string;
  as?: "h1" | "h2" | "h3";
  tone?: "light" | "dark";
  action?: ReactNode;
  className?: string;
}

/**
 * Encabezado canónico de sección con Mask + Blur reveal en el título y orquestación secuencial.
 */
export function SectionHeading({
  eyebrow,
  heading,
  body,
  as = "h2",
  tone = "light",
  action,
  className,
}: SectionHeadingProps) {
  const isDark = tone === "dark";

  return (
    <div
      className={cx(
        "flex flex-col gap-6 overflow-x-clip lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      <StaggerGroup stagger={0.07} delayChildren={0} className="space-y-3">
        {eyebrow ? (
          <StaggerItem variant="left">
            <Text
              as="p"
              variant="eyebrow"
              className={isDark ? "text-brand-sand" : "text-brand-navy"}
            >
              {eyebrow}
            </Text>
          </StaggerItem>
        ) : null}

        <Heading
          as={as}
          size="xl"
          tone={tone}
          className={cx(
            "max-w-[26ch]",
            isDark ? "text-canvas" : "text-ink",
          )}
        >
          <MaskText text={heading} tone={tone} />
        </Heading>

        {body ? (
          <StaggerItem variant="blur-up">
            <Text
              variant="lede"
              className={cx(
                "pt-1",
                isDark ? "text-canvas/80" : "text-ink-muted",
              )}
            >
              {body}
            </Text>
          </StaggerItem>
        ) : null}
      </StaggerGroup>

      {action ? (
        <Reveal variant="pop" delay={0.14} className="shrink-0">
          {action}
        </Reveal>
      ) : null}
    </div>
  );
}
