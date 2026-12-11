"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/atoms/Icon";
import { Text } from "@/components/atoms/Text";
import { TextMorph } from "@/components/atoms/TextMorph";
import { ModalShell } from "@/components/molecules/ModalShell";
import {
  buildDirectionalSlideVariants,
  TACTILE_SPRING,
} from "@/lib/motion/presets";
import type { MediaAsset } from "@/types/content";

interface ImageLightboxProps {
  items: MediaAsset[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

const slideVariants = buildDirectionalSlideVariants(115);

/**
 * Visor fotográfico de alta resolución con transición Direction-aware,
 * TextMorph en descripción y gestos Drag / Swipe para cambiar o cerrar.
 */
export function ImageLightbox({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: ImageLightboxProps) {
  const prefersReducedMotion = useReducedMotion();
  const [direction, setDirection] = useState<number>(1);
  const isOpen =
    activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const current = isOpen ? items[activeIndex] : null;

  const handlePrev = () => {
    if (activeIndex === null || items.length === 0) return;
    setDirection(-1);
    onNavigate((activeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (activeIndex === null || items.length === 0) return;
    setDirection(1);
    onNavigate((activeIndex + 1) % items.length);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (items.length <= 1) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      handlePrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      handleNext();
    }
  };

  return (
    <ModalShell
      open={isOpen}
      onClose={onClose}
      onKeyDown={handleKeyDown}
      dialogKey="image-lightbox"
      title={current?.alt || "Visor fotográfico"}
      variant="lightbox"
    >
      {current ? (
        <div className="flex flex-col gap-4">
          <div className="relative h-[70vh] w-full overflow-hidden bg-ink">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={`${current.src}-${activeIndex}`}
                custom={direction}
                variants={prefersReducedMotion ? undefined : slideVariants}
                initial={prefersReducedMotion ? false : "enter"}
                animate="center"
                exit={prefersReducedMotion ? undefined : "exit"}
                drag={prefersReducedMotion ? false : true}
                dragDirectionLock
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.28}
                onDragEnd={(_, info) => {
                  const absX = Math.abs(info.offset.x);
                  const absY = Math.abs(info.offset.y);

                  if (absY > absX && (info.offset.y > 100 || info.velocity.y > 380)) {
                    onClose();
                    return;
                  }

                  if (items.length > 1 && absX >= absY) {
                    if (info.offset.x < -65 || info.velocity.x < -300) {
                      handleNext();
                    } else if (info.offset.x > 65 || info.velocity.x > 300) {
                      handlePrev();
                    }
                  }
                }}
                className="relative h-full w-full cursor-grab active:cursor-grabbing"
              >
                <Image
                  src={current.src}
                  alt={current.alt}
                  fill
                  sizes="100vw"
                  className="pointer-events-none select-none object-contain"
                  priority
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 bg-ink px-4 py-3 text-canvas">
            <div className="min-w-0 space-y-0.5">
              {current.stage ? (
                <Text variant="label" className="text-brand-champagne">
                  {current.stage}
                </Text>
              ) : null}
              <p className="text-sm text-white/90">
                <TextMorph text={current.alt} />
              </p>
            </div>

            {items.length > 1 ? (
              <div className="flex items-center gap-3">
                <span className="text-xs tabular-nums text-white/70">
                  {(activeIndex ?? 0) + 1} / {items.length}
                </span>
                <motion.button
                  type="button"
                  onClick={handlePrev}
                  whileHover={prefersReducedMotion ? undefined : { x: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
                  transition={TACTILE_SPRING}
                  aria-label="Fotografía anterior"
                  className="inline-flex h-11 w-11 items-center justify-center bg-surface-elevated text-white transition-colors hover:bg-brand-navy cursor-pointer"
                >
                  <Icon name="arrow-left" className="h-4 w-4" />
                </motion.button>
                <motion.button
                  type="button"
                  onClick={handleNext}
                  whileHover={prefersReducedMotion ? undefined : { x: 2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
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
