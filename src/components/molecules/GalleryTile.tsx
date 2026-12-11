"use client";

import { cx } from "@/lib/cx";
import { LineDrawingFrame } from "@/components/atoms/LineDrawingFrame";
import {
  Photo,
  type PhotoAspect,
  type PhotoReveal,
} from "@/components/atoms/Photo";
import type { MediaAsset } from "@/types/content";

interface GalleryTileProps {
  media: MediaAsset;
  aspect?: PhotoAspect;
  sizes?: string;
  reveal?: PhotoReveal;
  revealDelay?: number;
  revealTrigger?: "inView" | "mount";
  parallax?: boolean;
  onSelect?: (media: MediaAsset) => void;
  className?: string;
}

/**
 * Celda fotográfica limpia sin pies de foto superpuestos, con Reveal geométrico
 * y zoom pronunciado al hover para galerías dinámicas.
 */
export function GalleryTile({
  media,
  aspect = "4/3",
  sizes = "(max-width: 768px) 100vw, 33vw",
  reveal = "up",
  revealDelay = 0,
  revealTrigger = "inView",
  parallax = false,
  onSelect,
  className,
}: GalleryTileProps) {
  if (onSelect) {
    return (
      <LineDrawingFrame delay={0.05 + revealDelay} className={className}>
        <button
          type="button"
          onClick={() => onSelect(media)}
          className="group block w-full overflow-hidden text-left cursor-pointer"
          aria-label={`Ampliar fotografía: ${media.alt}`}
        >
          <Photo
            src={media.src}
            alt={media.alt}
            aspect={aspect}
            sizes={sizes}
            zoomOnHover
            reveal={reveal}
            revealDelay={revealDelay}
            revealTrigger={revealTrigger}
            parallax={parallax}
            className="w-full"
          />
        </button>
      </LineDrawingFrame>
    );
  }

  return (
    <Photo
      src={media.src}
      alt={media.alt}
      aspect={aspect}
      sizes={sizes}
      reveal={reveal}
      revealDelay={revealDelay}
      revealTrigger={revealTrigger}
      parallax={parallax}
      className={cx("w-full", className)}
    />
  );
}
