"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/atoms/Icon";
import { Text } from "@/components/atoms/Text";
import { ModalShell } from "@/components/molecules/ModalShell";
import { ARCHITECTURAL_EASE, TACTILE_SPRING } from "@/lib/motion/presets";
import type { MediaAsset } from "@/types/content";

interface ImageLightboxProps {
  items: MediaAsset[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

/**
 * Visor fotográfico de alta resolución con cruce animado entre diapositivas.
 */
export function ImageLightbox({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: ImageLightboxProps) {
  const prefersReducedMotion = useReducedMotion();
  const isOpen =
    activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const current = isOpen ? items[activeIndex] : null;

  const handlePrev = () => {
    if (activeIndex === null) return;
    onNavigate((activeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (activeIndex === null) return;
    onNavigate((activeIndex + 1) % items.length);
  };

  return (
    <ModalShell
      open={isOpen}
      onClose={onClose}
      title={current?.alt || "Visor fotográfico"}
      variant="lightbox"
    >
      {current ? (
        <div className="flex flex-col gap-4">
          <div className="relative h-[70vh] w-full overflow-hidden bg-ink">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.src}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, scale: 0.985 }
                }
                animate={{ opacity: 1, scale: 1 }}
                exit={
                  prefersReducedMotion ? undefined : { opacity: 0, scale: 0.985 }
                }
                transition={{ duration: 0.24, ease: ARCHITECTURAL_EASE }}
                className="relative h-full w-full"
              >
                <Image
                  src={current.src}
                  alt={current.alt}
                  fill
                  sizes="100vw"
                  className="object-contain"
                  priority
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 bg-ink px-4 py-3 text-canvas">
            <motion.div
              key={`${current.src}-caption`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
              className="space-y-0.5"
            >
              {current.stage ? (
                <Text variant="label" className="text-brand-sand">
                  {current.stage}
                </Text>
              ) : null}
              <p className="text-sm text-white/90">{current.alt}</p>
            </motion.div>

            {items.length > 1 ? (
              <div className="flex items-center gap-3">
                <span className="text-xs tabular-nums text-white/70">
                  {String((activeIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(items.length).padStart(2, "0")}
                </span>
                <motion.button
                  type="button"
                  onClick={handlePrev}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                  transition={TACTILE_SPRING}
                  aria-label="Fotografía anterior"
                  className="inline-flex h-11 w-11 items-center justify-center bg-surface-elevated text-white transition-colors hover:bg-brand-navy cursor-pointer"
                >
                  <Icon name="arrow-left" className="h-4 w-4" />
                </motion.button>
                <motion.button
                  type="button"
                  onClick={handleNext}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                  transition={TACTILE_SPRING}
                  aria-label="Fotografía siguiente"
                  className="inline-flex h-11 w-11 items-center justify-center bg-surface-elevated text-white transition-colors hover:bg-brand-navy cursor-pointer"
                >
                  <Icon name="arrow-right" className="h-4 w-4" />
                </motion.button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </ModalShell>
  );
}
