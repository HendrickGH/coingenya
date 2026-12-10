"use client";

import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Photo } from "@/components/atoms/Photo";
import { Text } from "@/components/atoms/Text";
import type { ServiceItem } from "@/types/content";

interface ServiceCardProps {
  service: ServiceItem;
  tone?: "light" | "dark";
  onSelect?: (service: ServiceItem) => void;
  className?: string;
}

/**
 * Tarjeta de especialidad técnica con apertura opcional de alcances y entregables.
 */
export function ServiceCard({
  service,
  tone = "light",
  onSelect,
  className,
}: ServiceCardProps) {
  const isDark = tone === "dark";

  const cardInner = (
    <>
      <Photo
        src={service.coverImage.src}
        alt={service.coverImage.alt}
        aspect="16/10"
        sizes="(max-width: 768px) 100vw, 50vw"
        zoomOnHover
        surface={isDark ? "ink" : "bone"}
        className="w-full"
      />

      <div className="flex flex-1 flex-col justify-between gap-4 p-6 sm:p-8">
        <div className="space-y-3">
          <Text
            variant="label"
            className={isDark ? "text-brand-sand" : "text-brand-navy"}
          >
            {service.eyebrow}
          </Text>
          <Heading
            as="h3"
            size="lg"
            className={cx(
              "transition-colors",
              isDark
                ? "text-canvas group-hover:text-brand-sand"
                : "text-ink group-hover:text-brand-navy",
            )}
          >
            {service.title}
          </Heading>
          <Text
            variant="base"
            className={isDark ? "text-canvas/80" : "text-ink-muted"}
          >
            {service.summary}
          </Text>
        </div>

        {onSelect ? (
          <span
            className={cx(
              "inline-flex min-h-[44px] items-center gap-2 font-display text-xs uppercase tracking-[0.12em] font-semibold",
              isDark ? "text-canvas" : "text-brand-navy",
            )}
          >
            <span>Ver alcances y entregables</span>
            <Icon
              name="arrow-right"
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
            />
          </span>
        ) : null}
      </div>
    </>
  );

  const surfaceClass = isDark ? "bg-surface-elevated" : "bg-canvas";

  if (onSelect) {
    return (
      <article className={cx("group flex flex-col", surfaceClass, className)}>
        <button
          type="button"
          onClick={() => onSelect(service)}
          className="flex h-full w-full flex-col text-left transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          {cardInner}
        </button>
      </article>
    );
  }

  return (
    <article className={cx("group flex flex-col", surfaceClass, className)}>
      {cardInner}
    </article>
  );
}
