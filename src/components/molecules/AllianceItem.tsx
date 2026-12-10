import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { Text } from "@/components/atoms/Text";
import type { AllianceItemData } from "@/types/content";

interface AllianceItemProps {
  alliance: AllianceItemData;
  tone?: "light" | "dark";
  className?: string;
}

/**
 * Bloque de cliente estratégico o alianza institucional.
 */
export function AllianceItem({
  alliance,
  tone = "light",
  className,
}: AllianceItemProps) {
  const isDark = tone === "dark";

  return (
    <div
      className={cx(
        "flex flex-col justify-between gap-3 p-6 sm:p-7 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1",
        isDark ? "bg-surface-elevated" : "bg-canvas",
        className,
      )}
    >
      <div className="space-y-2">
        <Text
          variant="label"
          className={isDark ? "text-brand-sand" : "text-brand-navy"}
        >
          {alliance.sector}
        </Text>
        <Heading
          as="h3"
          size="md"
          className={isDark ? "text-canvas" : "text-ink"}
        >
          {alliance.name}
        </Heading>
      </div>
      <Text
        variant="sm"
        className={isDark ? "text-canvas/80" : "text-ink-muted"}
      >
        {alliance.scope}
      </Text>
    </div>
  );
}
