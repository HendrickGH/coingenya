"use client";

import { cx } from "@/lib/cx";
import {
  Photo,
  type PhotoAspect,
  type PhotoReveal,
} from "@/components/atoms/Photo";
import type { MediaAsset } from "@/types/content";

interface GalleryTileProps {
  media: MediaAsset;
  aspect?: PhotoAspect;
  fill?: boolean;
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
 * y botón accesible estirado sin anidar bloques dentro de `<button>`.
 */
export function GalleryTile({
  media,
  aspect = "4/3",
  fill = false,
  sizes = "(max-width: 768px) 100vw, 33vw",
  reveal = "up",
  revealDelay = 0,
  revealTrigger = "inView",
  parallax = false,
  onSelect,
  className,
}: GalleryTileProps) {
  const resolvedAspect: PhotoAspect = fill ? "auto" : aspect;
  const photoSizeClass = fill ? "h-full w-full" : "w-full";

  if (onSelect) {
    return (
      <div
        className={cx(
          "group overflow-hidden has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-navy has-[:focus-visible]:outline-offset-4",
          fill ? "absolute inset-0" : "relative block w-full",
          className,
        )}
      >
        <Photo
          src={media.src}
          alt={media.alt}
          aspect={resolvedAspect}
          sizes={sizes}
          zoomOnHover
          reveal={reveal}
          revealDelay={revealDelay}
          revealTrigger={revealTrigger}
          parallax={parallax}
          className={photoSizeClass}
        />
        <button
          type="button"
          onClick={() => onSelect(media)}
          aria-label={`Ampliar fotografía: ${media.alt}`}
          className="absolute inset-0 z-10 cursor-pointer focus:outline-none"
        />
      </div>
    );
  }

  return (
    <Photo
      src={media.src}
      alt={media.alt}
      aspect={resolvedAspect}
      sizes={sizes}
      reveal={reveal}
      revealDelay={revealDelay}
      revealTrigger={revealTrigger}
      parallax={parallax}
      className={cx(
        fill ? "absolute inset-0 h-full w-full" : "w-full",
        className,
      )}
    />
  );
}
