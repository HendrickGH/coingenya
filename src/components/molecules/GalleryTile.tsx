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
      <div
        className={cx(
          "group relative block w-full overflow-hidden has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-navy has-[:focus-visible]:outline-offset-4",
          className,
        )}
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
