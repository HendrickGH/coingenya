"use client";

import Image from "next/image";
import { Icon } from "@/components/atoms/Icon";
import { Text } from "@/components/atoms/Text";
import { ModalShell } from "@/components/molecules/ModalShell";
import type { MediaAsset } from "@/types/content";

interface ImageLightboxProps {
  items: MediaAsset[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

/**
 * Visor fotográfico de alta resolución con navegación entre diapositivas.
 */
export function ImageLightbox({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: ImageLightboxProps) {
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
          <div className="relative h-[70vh] w-full bg-ink">
            <Image
              src={current.src}
              alt={current.alt}
              fill
              sizes="100vw"
              className="object-contain"
              priority
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 bg-ink px-4 py-3 text-canvas">
            <div className="space-y-0.5">
              {current.stage ? (
                <Text variant="label" className="text-brand-sand">
                  {current.stage}
                </Text>
              ) : null}
              <p className="text-sm text-white/90">{current.alt}</p>
            </div>

            {items.length > 1 ? (
              <div className="flex items-center gap-3">
                <span className="text-xs tabular-nums text-white/70">
                  {String((activeIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(items.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Fotografía anterior"
                  className="inline-flex h-11 w-11 items-center justify-center bg-surface-elevated text-white hover:bg-brand-navy cursor-pointer"
                >
                  <Icon name="arrow-left" className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Fotografía siguiente"
                  className="inline-flex h-11 w-11 items-center justify-center bg-surface-elevated text-white hover:bg-brand-navy cursor-pointer"
                >
                  <Icon name="arrow-right" className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </ModalShell>
  );
}
