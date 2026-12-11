"use client";

import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Photo, type PhotoReveal } from "@/components/atoms/Photo";
import { Text } from "@/components/atoms/Text";
import { TACTILE_SPRING } from "@/lib/motion/presets";
import type { ServiceItem } from "@/types/content";

interface ServiceCardProps {
  service: ServiceItem;
  tone?: "light" | "dark";
  sharedLayout?: boolean;
  reveal?: PhotoReveal;
  revealDelay?: number;
  parallax?: boolean;
  onSelect?: (service: ServiceItem) => void;
  className?: string;
}

/**
 * Tarjeta de especialidad técnica con Reveal de máscara + Parallax en la fotografía,
 * Shared element transition opcional y botón semántico estirado.
 */
export function ServiceCard({
  service,
  tone = "light",
  sharedLayout = false,
  reveal = "up",
  revealDelay = 0,
  parallax = true,
  onSelect,
  className,
}: ServiceCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDark = tone === "dark";

  const surfaceClass = isDark
    ? "border border-white/10 border-t-2 border-t-transparent bg-surface-elevated transition-colors duration-300 hover:border-t-brand-champagne"
    : "border border-bone-line border-t-2 border-t-transparent bg-canvas transition-colors duration-300 hover:border-t-brand-navy";

  const cardInner = (
    <>
      <motion.div
        layoutId={
          sharedLayout && !prefersReducedMotion
            ? `service-cover-${service.slug}`
            : undefined
        }
        transition={TACTILE_SPRING}
        className="w-full"
      >
        <Photo
          src={service.coverImage.src}
          alt={service.coverImage.alt}
          aspect="16/10"
          sizes="(max-width: 768px) 100vw, 50vw"
          zoomOnHover={Boolean(onSelect)}
          reveal={reveal}
          revealDelay={revealDelay}
          parallax={parallax}
          surface={isDark ? "ink" : "bone"}
          className="w-full"
        />
      </motion.div>

      <div className="flex flex-1 flex-col justify-between gap-5 p-6 sm:p-8">
        <div className="space-y-3">
          <Text
            variant="label"
            className={isDark ? "text-brand-champagne" : "text-brand-bronze"}
          >
            {service.eyebrow}
          </Text>
          <Heading
            as="h3"
            size="lg"
            tone={tone}
            className={cx(
              "transition-colors",
              isDark
                ? "text-canvas group-hover:text-brand-champagne"
                : "text-ink group-hover:text-brand-navy",
            )}
          >
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(service)}
                className="text-left focus:outline-none after:absolute after:inset-0 after:z-10 cursor-pointer"
              >
                {service.title}
              </button>
            ) : (
              service.title
            )}
          </Heading>
          <Text
            variant="sm"
            className={isDark ? "text-canvas/80" : "text-ink-muted"}
          >
            {service.summary}
          </Text>
        </div>

        {onSelect ? (
          <span
            aria-hidden="true"
            className={cx(
              "inline-flex min-h-[44px] items-center gap-2 font-display text-xs uppercase tracking-[0.14em] font-semibold",
              isDark ? "text-canvas" : "text-brand-navy",
            )}
          >
            <span>Ver alcances</span>
            <Icon
              name="arrow-right"
              className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5"
            />
          </span>
        ) : null}
      </div>
    </>
  );

  if (onSelect) {
    return (
      <motion.article
        whileHover={prefersReducedMotion ? undefined : { y: -2 }}
        transition={TACTILE_SPRING}
        className={cx(
          "group relative flex flex-col transition-transform active:scale-[0.985] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-navy has-[:focus-visible]:outline-offset-4",
          surfaceClass,
          className,
        )}
      >
        {cardInner}
      </motion.article>
    );
  }

  return (
    <article className={cx("group flex flex-col", surfaceClass, className)}>
      {cardInner}
    </article>
  );
}
