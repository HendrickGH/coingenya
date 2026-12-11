import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { NumberTicker } from "@/components/atoms/NumberTicker";
import { Text } from "@/components/atoms/Text";
import type { MetricItem } from "@/types/content";

interface StatItemProps {
  metric: MetricItem;
  tone?: "light" | "dark";
  className?: string;
}

/**
 * Tarjeta individual de métrica con ticker numérico tabular.
 */
export function StatItem({
  metric,
  tone = "light",
  className,
}: StatItemProps) {
  const isDark = tone === "dark";

  return (
    <div
      className={cx(
        "flex flex-col justify-between border-t-2 p-6 sm:p-7",
        isDark
          ? "border-brand-champagne/45 bg-surface-elevated"
          : "border-brand-bronze/45 bg-canvas",
        className,
      )}
    >
      <div className="space-y-3">
        <Text
          as="span"
          variant="label"
          className={isDark ? "text-brand-sand" : "text-brand-navy"}
        >
          {metric.label}
        </Text>
        <Heading
          as="div"
          size="stat"
          className={isDark ? "text-canvas" : "text-ink"}
        >
          {metric.isYear ? (
            <span className="font-display tabular-nums">
              {metric.prefix}
              {metric.value}
              {metric.suffix}
            </span>
          ) : (
            <NumberTicker
              value={metric.value}
              prefix={metric.prefix}
              suffix={metric.suffix}
            />
          )}
        </Heading>
      </div>

      <div className="mt-5 space-y-2.5">
        <Text
          variant="sm"
          className={isDark ? "text-canvas/80" : "text-ink-muted"}
        >
          {metric.detail}
        </Text>
        {metric.isPlaceholder ? (
          <span
            className={cx(
              "inline-block border-l-2 px-2.5 py-1 text-xs font-medium tracking-[0.04em]",
              isDark
                ? "border-brand-champagne bg-ink text-brand-champagne"
                : "border-brand-bronze bg-ivory text-brand-bronze",
            )}
          >
            Pendiente de validación cliente
          </span>
        ) : null}
      </div>
    </div>
  );
}
