"use client";

import { cx } from "@/lib/cx";
import { Photo, type PhotoAspect } from "@/components/atoms/Photo";
import type { MediaAsset } from "@/types/content";

interface GalleryTileProps {
  media: MediaAsset;
  aspect?: PhotoAspect;
  sizes?: string;
  onSelect?: (media: MediaAsset) => void;
  className?: string;
}

/**
 * Celda fotográfica limpia sin pies de foto superpuestos para galerías dinámicas.
 */
export function GalleryTile({
  media,
  aspect = "4/3",
  sizes = "(max-width: 768px) 100vw, 33vw",
  onSelect,
  className,
}: GalleryTileProps) {
  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(media)}
        className={cx(
          "group block w-full overflow-hidden text-left cursor-pointer",
          className,
        )}
        aria-label={`Ampliar fotografía: ${media.alt}`}
      >
        <Photo
          src={media.src}
          alt={media.alt}
          aspect={aspect}
          sizes={sizes}
          zoomOnHover
          className="w-full"
        />
      </button>
    );
  }

  return (
    <Photo
      src={media.src}
      alt={media.alt}
      aspect={aspect}
      sizes={sizes}
      className={cx("w-full", className)}
    />
  );
}
