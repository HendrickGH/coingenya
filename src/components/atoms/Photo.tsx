import Image from "next/image";
import { cx } from "@/lib/cx";

export type PhotoAspect = "16/10" | "16/9" | "4/3" | "4/5" | "1/1" | "auto";

interface PhotoProps {
  src: string;
  alt: string;
  aspect?: PhotoAspect;
  sizes: string;
  priority?: boolean;
  zoomOnHover?: boolean;
  surface?: "bone" | "ink";
  className?: string;
  imgClassName?: string;
}

const ASPECT_CLASSES: Record<PhotoAspect, string> = {
  "16/10": "aspect-[16/10]",
  "16/9": "aspect-video",
  "4/3": "aspect-[4/3]",
  "4/5": "aspect-[4/5]",
  "1/1": "aspect-square",
  auto: "",
};

/**
 * Wrapper único sobre `next/image` con geometría ortogonal `0px` y recorte limpio.
 */
export function Photo({
  src,
  alt,
  aspect = "4/3",
  sizes,
  priority = false,
  zoomOnHover = false,
  surface = "bone",
  className,
  imgClassName,
}: PhotoProps) {
  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-none",
        surface === "ink" ? "bg-surface-elevated" : "bg-bone",
        ASPECT_CLASSES[aspect],
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cx(
          "object-cover object-center",
          zoomOnHover &&
            "transition-transform duration-500 ease-out group-hover:scale-[1.03]",
          imgClassName,
        )}
      />
    </div>
  );
}
