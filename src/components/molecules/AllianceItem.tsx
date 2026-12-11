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
        "flex flex-col justify-between gap-4 border-t p-6 sm:p-7",
        isDark
          ? "border-white/15 bg-surface-elevated"
          : "border-bone-line bg-canvas",
        className,
      )}
    >
      <div className="space-y-2.5">
        <div className="flex items-start sm:min-h-[2.25rem]">
          <Text
            as="span"
            variant="label"
            className={cx(
              "leading-[1.35]",
              isDark ? "text-brand-champagne" : "text-brand-bronze",
            )}
          >
            {alliance.sector}
          </Text>
        </div>
        <Heading
          as="h3"
          size="md"
          className={cx(
            "lg:min-h-[3.25rem]",
            isDark ? "text-canvas" : "text-ink",
          )}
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
