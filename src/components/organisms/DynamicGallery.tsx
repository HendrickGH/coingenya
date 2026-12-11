"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import type { PhotoReveal } from "@/components/atoms/Photo";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { GalleryTile } from "@/components/molecules/GalleryTile";
import type { MediaAsset } from "@/types/content";

export type GalleryLayout = "grid" | "mosaic" | "horizontal-strip";

interface DynamicGalleryProps {
  items: MediaAsset[];
  layout?: GalleryLayout;
  trigger?: "inView" | "mount";
  parallax?: boolean;
  onItemClick?: (media: MediaAsset, index: number) => void;
  emptyMessage?: string;
  className?: string;
}

const TILE_REVEALS: PhotoReveal[] = ["up", "left", "right", "zoom"];

/**
 * Galería dinámica reusable alimentada por props (`items`, `layout`, `onItemClick`),
 * con Reveal alternado + Parallax en cuadrículas y tira arrastrable (`Drag` + `Rubber-banding`).
 */
export function DynamicGallery({
  items,
  layout = "grid",
  trigger = "inView",
  parallax = true,
  onItemClick,
  emptyMessage = "Sin fotografías disponibles por el momento.",
  className,
}: DynamicGalleryProps) {
  const prefersReducedMotion = useReducedMotion();
  const stripRef = useRef<HTMLDivElement>(null);
  const draggedRef = useRef(false);

  if (items.length === 0) {
    return (
      <div className="bg-bone p-10 text-center text-sm text-ink-muted">
        {emptyMessage}
      </div>
    );
  }

  if (layout === "horizontal-strip") {
    return (
      <div ref={stripRef} className={cx("overflow-hidden pb-2", className)}>
        <motion.div
          drag={prefersReducedMotion ? false : "x"}
          dragConstraints={stripRef}
          dragElastic={0.18}
          dragTransition={{ bounceStiffness: 420, bounceDamping: 32 }}
          onDragStart={() => {
            draggedRef.current = true;
          }}
          onDragEnd={() => {
            window.setTimeout(() => {
              draggedRef.current = false;
            }, 90);
          }}
          className="flex w-max cursor-grab gap-3 active:cursor-grabbing"
        >
          {items.map((media, idx) => (
            <div
              key={`${media.src}-${idx}`}
              className="w-[80vw] shrink-0 sm:w-[48vw] lg:w-[360px]"
            >
              <GalleryTile
                media={media}
                aspect="4/3"
                sizes="(max-width: 640px) 80vw, 360px"
                reveal={TILE_REVEALS[idx % TILE_REVEALS.length]}
                revealDelay={Math.min(idx * 0.05, 0.2)}
                revealTrigger={trigger}
                onSelect={
                  onItemClick
                    ? (item) => {
                        if (!draggedRef.current) onItemClick(item, idx);
                      }
                    : undefined
                }
              />
            </div>
          ))}
        </motion.div>
      </div>
    );
  }

  if (layout === "mosaic") {
    return (
      <StaggerGroup
        trigger={trigger}
        stagger={0.055}
        className={cx(
          "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12",
          className,
        )}
      >
        {items.map((media, idx) => {
          const isWide = idx % 5 === 0;
          return (
            <StaggerItem
              key={`${media.src}-${idx}`}
              variant="blur-up"
              className={isWide ? "lg:col-span-6" : "lg:col-span-3"}
            >
              <GalleryTile
                media={media}
                aspect={isWide ? "16/10" : "4/3"}
                sizes={
                  isWide
                    ? "(max-width: 1024px) 100vw, 50vw"
                    : "(max-width: 1024px) 50vw, 25vw"
                }
                reveal={TILE_REVEALS[idx % TILE_REVEALS.length]}
                revealDelay={Math.min(idx * 0.05, 0.25)}
                revealTrigger={trigger}
                parallax={parallax}
                onSelect={
                  onItemClick ? (item) => onItemClick(item, idx) : undefined
                }
              />
            </StaggerItem>
          );
        })}
      </StaggerGroup>
    );
  }

  return (
    <StaggerGroup
      trigger={trigger}
      stagger={0.06}
      className={cx(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {items.map((media, idx) => (
        <StaggerItem key={`${media.src}-${idx}`} variant="blur-up">
          <GalleryTile
            media={media}
            aspect="4/3"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            reveal={TILE_REVEALS[idx % TILE_REVEALS.length]}
            revealDelay={Math.min(idx * 0.05, 0.25)}
            revealTrigger={trigger}
            parallax={parallax}
            onSelect={
              onItemClick ? (item) => onItemClick(item, idx) : undefined
            }
          />
        </StaggerItem>
      ))}
    </StaggerGroup>
  );
}
