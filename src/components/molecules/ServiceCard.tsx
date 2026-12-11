"use client";

import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { LineDrawingFrame } from "@/components/atoms/LineDrawingFrame";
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
 * Tarjeta de especialidad técnica con trazado CAD, Reveal de máscara + Parallax
 * en la fotografía, Shared element transition opcional y feedback resorte.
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

  const cardInner = (
    <>
      <LineDrawingFrame tone={tone} delay={0.08 + revealDelay} className="w-full">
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
            zoomOnHover
            reveal={reveal}
            revealDelay={revealDelay}
            parallax={parallax}
            surface={isDark ? "ink" : "bone"}
            className="w-full"
          />
        </motion.div>
      </LineDrawingFrame>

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
              className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5"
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
        <motion.button
          type="button"
          onClick={() => onSelect(service)}
          whileHover={prefersReducedMotion ? undefined : { y: -6 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
          transition={TACTILE_SPRING}
          className="flex h-full w-full flex-col text-left cursor-pointer"
        >
          {cardInner}
        </motion.button>
      </article>
    );
  }

  return (
    <motion.article
      whileHover={prefersReducedMotion ? undefined : { y: -4 }}
      transition={TACTILE_SPRING}
      className={cx("group flex flex-col", surfaceClass, className)}
    >
      {cardInner}
    </motion.article>
  );
}
