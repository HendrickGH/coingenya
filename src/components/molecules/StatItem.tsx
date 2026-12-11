import { cx } from "@/lib/cx";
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
        "flex flex-col justify-between p-6 sm:p-7",
        isDark ? "bg-surface-elevated" : "bg-canvas",
        className,
      )}
    >
      <div className="space-y-2">
        <Text
          as="span"
          variant="label"
          className={isDark ? "text-brand-sand" : "text-brand-navy"}
        >
          {metric.label}
        </Text>
        <div
          className={cx(
            "text-3xl font-semibold sm:text-4xl",
            isDark ? "text-canvas" : "text-ink",
          )}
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
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <Text
          variant="sm"
          className={isDark ? "text-canvas/75" : "text-ink-muted"}
        >
          {metric.detail}
        </Text>
        {metric.isPlaceholder ? (
          <span
            className={cx(
              "inline-block px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em]",
              isDark
                ? "bg-ink text-brand-sand"
                : "bg-bone text-ink-muted",
            )}
          >
            Pendiente de validación cliente
          </span>
        ) : null}
      </div>
    </div>
  );
}
