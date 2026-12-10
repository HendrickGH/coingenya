"use client";

import { cx } from "@/lib/cx";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { GalleryTile } from "@/components/molecules/GalleryTile";
import type { MediaAsset } from "@/types/content";

export type GalleryLayout = "grid" | "mosaic" | "horizontal-strip";

interface DynamicGalleryProps {
  items: MediaAsset[];
  layout?: GalleryLayout;
  trigger?: "inView" | "mount";
  onItemClick?: (media: MediaAsset, index: number) => void;
  emptyMessage?: string;
  className?: string;
}

/**
 * Galería dinámica reusable alimentada por props (`items`, `layout`, `onItemClick`),
 * con aparición escalonada para cuadrículas y mosaicos.
 */
export function DynamicGallery({
  items,
  layout = "grid",
  trigger = "inView",
  onItemClick,
  emptyMessage = "Sin fotografías disponibles por el momento.",
  className,
}: DynamicGalleryProps) {
  if (items.length === 0) {
    return (
      <div className="bg-bone p-10 text-center text-sm text-ink-muted">
        {emptyMessage}
      </div>
    );
  }

  if (layout === "horizontal-strip") {
    return (
      <StaggerGroup
        trigger={trigger}
        stagger={0.06}
        className={cx(
          "flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-none",
          className,
        )}
      >
        {items.map((media, idx) => (
          <StaggerItem
            key={`${media.src}-${idx}`}
            variant="scale"
            className="w-[80vw] shrink-0 snap-start sm:w-[48vw] lg:w-[360px]"
          >
            <GalleryTile
              media={media}
              aspect="4/3"
              sizes="(max-width: 640px) 80vw, 360px"
              onSelect={
                onItemClick ? (item) => onItemClick(item, idx) : undefined
              }
            />
          </StaggerItem>
        ))}
      </StaggerGroup>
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
              variant={isWide ? "clip" : "up"}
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
        <StaggerItem key={`${media.src}-${idx}`} variant="clip">
          <GalleryTile
            media={media}
            aspect="4/3"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onSelect={
              onItemClick ? (item) => onItemClick(item, idx) : undefined
            }
          />
        </StaggerItem>
      ))}
    </StaggerGroup>
  );
}
