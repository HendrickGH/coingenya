import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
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
 * Encabezado canónico de sección: Eyebrow → Heading → Lede + Action opcional.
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
        "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      <div className="space-y-3">
        {eyebrow ? (
          <Text
            as="p"
            variant="eyebrow"
            className={isDark ? "text-brand-sand" : "text-brand-navy"}
          >
            {eyebrow}
          </Text>
        ) : null}
        <Heading
          as={as}
          size="xl"
          className={cx(
            "max-w-[26ch]",
            isDark ? "text-canvas" : "text-ink",
          )}
        >
          {heading}
        </Heading>
        {body ? (
          <Text
            variant="lede"
            className={cx(
              "pt-1",
              isDark ? "text-canvas/80" : "text-ink-muted",
            )}
          >
            {body}
          </Text>
        ) : null}
      </div>

      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
