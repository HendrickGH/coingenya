"use client";

import { useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Photo } from "@/components/atoms/Photo";
import { Reveal } from "@/components/atoms/Reveal";
import type { SectionTone } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
import { cx } from "@/lib/cx";
import { ARCHITECTURAL_EASE } from "@/lib/motion/presets";
import type { MediaAsset } from "@/types/content";

export interface EditorialCarouselItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image?: MediaAsset;
  accent?: "default" | "bronze";
}

interface EditorialCarouselProps {
  items: EditorialCarouselItem[];
  ariaLabel: string;
  tone?: SectionTone;
}

/**
 * Carrusel manual editorial reutilizable: fotografía ancha con Crossfade
 * continuo sin desmontaje, flechas centradas verticalmente en los extremos
 * izquierdo y derecho, y debajo eyebrow, título y descripción.
 */
export function EditorialCarousel({
  items,
  ariaLabel,
  tone = "bone",
}: EditorialCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const isDark = tone === "ink";

  if (items.length === 0) return null;

  const safeIndex = activeIndex < items.length ? activeIndex : 0;
  const activeItem = items[safeIndex];
  const isBronze = activeItem.accent === "bronze";

  const goTo = (nextRaw: number) => {
    const total = items.length;
    if (total <= 1) return;
    const normalized = ((nextRaw % total) + total) % total;
    if (normalized === safeIndex) return;
    setHasInteracted(true);
    setActiveIndex(normalized);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(safeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(safeIndex + 1);
    }
  };

  const arrowButtonClass = cx(
    "absolute top-1/2 z-20 -translate-y-1/2 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center border transition-colors duration-200 cursor-pointer",
    "border-white/25 bg-ink/70 text-canvas backdrop-blur-xs hover:border-brand-navy hover:bg-brand-navy hover:text-white",
  );

  return (
    <Reveal variant="up">
      <div
        role="region"
        aria-roledescription="carrusel"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="focus:outline-none"
      >
        <motion.div
          drag={items.length > 1 && !prefersReducedMotion ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.1}
          onDragEnd={(_, info) => {
            if (info.offset.x < -55 || info.velocity.x < -300) {
              goTo(safeIndex + 1);
            } else if (info.offset.x > 55 || info.velocity.x > 300) {
              goTo(safeIndex - 1);
            }
          }}
          className={cx(
            "relative aspect-video w-full overflow-hidden",
            isDark ? "bg-surface-elevated" : "bg-bone",
          )}
        >
          {items.map((item, idx) => {
            const isCurrent = idx === safeIndex;
            if (!item.image) return null;
            return (
              <motion.div
                key={item.id}
                aria-hidden={!isCurrent}
                initial={false}
                animate={{ opacity: isCurrent ? 1 : 0 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.42, ease: ARCHITECTURAL_EASE }
                }
                style={{ zIndex: isCurrent ? 1 : 0 }}
                className="pointer-events-none absolute inset-0"
              >
                <Photo
                  src={item.image.src}
                  alt={item.image.alt}
                  aspect="auto"
                  sizes="(max-width: 1280px) 100vw, 1200px"
                  surface={isDark ? "ink" : "bone"}
                  className="h-full w-full"
                />
              </motion.div>
            );
          })}

          {items.length > 1 ? (
            <>
              <button
                type="button"
                onClick={() => goTo(safeIndex - 1)}
                aria-label="Elemento anterior"
                className={cx(arrowButtonClass, "left-3 sm:left-5")}
              >
                <Icon name="arrow-left" className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>

              <button
                type="button"
                onClick={() => goTo(safeIndex + 1)}
                aria-label="Siguiente elemento"
                className={cx(arrowButtonClass, "right-3 sm:right-5")}
              >
                <Icon name="arrow-right" className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </>
          ) : null}
        </motion.div>

        <div className="mt-6 max-w-3xl sm:mt-8" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={activeItem.id}
              initial={
                hasInteracted && !prefersReducedMotion
                  ? { opacity: 0, y: 6 }
                  : false
              }
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.24, ease: ARCHITECTURAL_EASE }}
              className="space-y-2.5"
            >
              <Text
                as="p"
                variant="label"
                className={
                  isDark
                    ? "text-brand-champagne"
                    : isBronze
                      ? "text-brand-bronze"
                      : "text-brand-navy"
                }
              >
                {activeItem.eyebrow}
              </Text>

              <Heading
                as="h3"
                size="lg"
                tone={isDark ? "dark" : "light"}
                className={isDark ? "text-canvas" : "text-ink"}
              >
                {activeItem.title}
              </Heading>

              <Text
                variant="base"
                className={cx(
                  "pt-0.5",
                  isDark ? "text-canvas/80" : "text-ink-muted",
                )}
              >
                {activeItem.description}
              </Text>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Reveal>
  );
}
