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

type BentoBlock =
  | { kind: "single"; start: number }
  | { kind: "pair"; start: number }
  | { kind: "bento-left" | "bento-right"; start: number };

/**
 * Partitions any item count into zero-gap architectural blocks (`single`,
 * `pair`, and alternating `row-span-2` bento triples).
 */
function buildBentoBlocks(count: number): BentoBlock[] {
  if (count <= 0) return [];
  if (count === 1) return [{ kind: "single", start: 0 }];

  const blocks: BentoBlock[] = [];
  let offset = 0;
  let bentoCount = 0;

  const pushBento = () => {
    blocks.push({
      kind: bentoCount % 2 === 0 ? "bento-left" : "bento-right",
      start: offset,
    });
    offset += 3;
    bentoCount += 1;
  };

  const pushPair = () => {
    blocks.push({ kind: "pair", start: offset });
    offset += 2;
  };

  if (count % 3 === 0) {
    while (offset < count) pushBento();
    return blocks;
  }

  while (offset < count) {
    const rem = count - offset;
    if (rem === 2 || rem === 4) {
      pushPair();
    } else if (rem === 3 || rem === 5) {
      pushBento();
    } else {
      const lastKind = blocks[blocks.length - 1]?.kind;
      if (lastKind === "bento-left" || lastKind === "bento-right") {
        pushPair();
      } else {
        pushBento();
      }
    }
  }

  return blocks;
}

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
    const blocks = buildBentoBlocks(items.length);

    return (
      <StaggerGroup
        trigger={trigger}
        stagger={0.055}
        className={cx("flex flex-col gap-3", className)}
      >
        {blocks.map((block) => {
          if (block.kind === "single") {
            const idx = block.start;
            const media = items[idx];
            return (
              <div
                key={`${block.kind}-${block.start}`}
                className="grid grid-cols-1 gap-3"
              >
                <StaggerItem key={`${media.src}-${idx}`} variant="blur-up">
                  <GalleryTile
                    media={media}
                    aspect="16/9"
                    sizes="(max-width: 1280px) 100vw, 1200px"
                    reveal={TILE_REVEALS[idx % TILE_REVEALS.length]}
                    revealDelay={Math.min(idx * 0.05, 0.25)}
                    revealTrigger={trigger}
                    parallax={parallax}
                    onSelect={
                      onItemClick ? (item) => onItemClick(item, idx) : undefined
                    }
                  />
                </StaggerItem>
              </div>
            );
          }

          if (block.kind === "pair") {
            return (
              <div
                key={`${block.kind}-${block.start}`}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {[0, 1].map((offset) => {
                  const idx = block.start + offset;
                  const media = items[idx];
                  return (
                    <StaggerItem key={`${media.src}-${idx}`} variant="blur-up">
                      <GalleryTile
                        media={media}
                        aspect="16/10"
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 600px"
                        reveal={TILE_REVEALS[idx % TILE_REVEALS.length]}
                        revealDelay={Math.min(idx * 0.05, 0.25)}
                        revealTrigger={trigger}
                        parallax={parallax}
                        onSelect={
                          onItemClick
                            ? (item) => onItemClick(item, idx)
                            : undefined
                        }
                      />
                    </StaggerItem>
                  );
                })}
              </div>
            );
          }

          const isFeaturedRight = block.kind === "bento-right";
          const featuredIdx = block.start;
          const featuredMedia = items[featuredIdx];
          const sideColClass = isFeaturedRight
            ? "lg:col-start-1"
            : "lg:col-start-3";

          return (
            <div
              key={`${block.kind}-${block.start}`}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2"
            >
              <StaggerItem
                key={`${featuredMedia.src}-${featuredIdx}`}
                variant="blur-up"
                className={cx(
                  "relative aspect-[16/10] sm:col-span-2 lg:col-span-2 lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:h-full",
                  isFeaturedRight ? "lg:col-start-2" : "lg:col-start-1",
                )}
              >
                <GalleryTile
                  media={featuredMedia}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  reveal={TILE_REVEALS[featuredIdx % TILE_REVEALS.length]}
                  revealDelay={Math.min(featuredIdx * 0.05, 0.25)}
                  revealTrigger={trigger}
                  parallax={parallax}
                  onSelect={
                    onItemClick
                      ? (item) => onItemClick(item, featuredIdx)
                      : undefined
                  }
                />
              </StaggerItem>

              {[1, 2].map((offset) => {
                const idx = block.start + offset;
                const media = items[idx];
                return (
                  <StaggerItem
                    key={`${media.src}-${idx}`}
                    variant="blur-up"
                    className={cx(
                      sideColClass,
                      offset === 1 ? "lg:row-start-1" : "lg:row-start-2",
                    )}
                  >
                    <GalleryTile
                      media={media}
                      aspect="16/10"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      reveal={TILE_REVEALS[idx % TILE_REVEALS.length]}
                      revealDelay={Math.min(idx * 0.05, 0.25)}
                      revealTrigger={trigger}
                      parallax={parallax}
                      onSelect={
                        onItemClick
                          ? (item) => onItemClick(item, idx)
                          : undefined
                      }
                    />
                  </StaggerItem>
                );
              })}
            </div>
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
