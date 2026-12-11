"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { cx } from "@/lib/cx";
import { ARCHITECTURAL_EASE, VIEWPORT_ONCE } from "@/lib/motion/presets";

export type PhotoAspect = "16/10" | "16/9" | "4/3" | "4/5" | "1/1" | "auto";
export type PhotoReveal = "none" | "up" | "left" | "right" | "zoom";

interface PhotoProps {
  src: string;
  alt: string;
  aspect?: PhotoAspect;
  sizes: string;
  priority?: boolean;
  zoomOnHover?: boolean;
  reveal?: PhotoReveal;
  revealDelay?: number;
  revealTrigger?: "inView" | "mount";
  parallax?: boolean;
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

function getInitialShutter(reveal: PhotoReveal) {
  switch (reveal) {
    case "up":
      return { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.15, scale: 1 };
    case "left":
      return { clipPath: "inset(0% 100% 0% 0%)", opacity: 0.15, scale: 1 };
    case "right":
      return { clipPath: "inset(0% 0% 0% 100%)", opacity: 0.15, scale: 1 };
    case "zoom":
      return { clipPath: "inset(0% 0% 0% 0%)", opacity: 0, scale: 0.9 };
    case "none":
    default:
      return { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, scale: 1 };
  }
}

const VISIBLE_SHUTTER = {
  clipPath: "inset(0% 0% 0% 0%)",
  opacity: 1,
  scale: 1,
};

/**
 * Aísla `useScroll` para que solo las fotografías con `parallax` activo
 * suscriban observadores de desplazamiento en viewport.
 */
function ParallaxMediaLayer({
  targetRef,
  enableReveal,
  isRevealed,
  revealDelay,
  children,
}: {
  targetRef: RefObject<HTMLDivElement | null>;
  enableReveal: boolean;
  isRevealed: boolean;
  revealDelay: number;
  children: ReactNode;
}) {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <motion.div
      initial={enableReveal ? { scale: 1.16 } : false}
      animate={
        enableReveal
          ? isRevealed
            ? { scale: 1 }
            : { scale: 1.16 }
          : undefined
      }
      transition={{
        duration: 0.96,
        delay: revealDelay,
        ease: ARCHITECTURAL_EASE,
      }}
      style={{ y: parallaxY }}
      className="absolute -inset-y-[8%] inset-x-0 will-change-transform"
    >
      {children}
    </motion.div>
  );
}

/**
 * Wrapper único sobre `next/image` con geometría ortogonal `0px`,
 * observación de intersección sobre el contenedor sin recorte (`containerRef`),
 * Reveal por máscara (`clipPath`), de-zoom óptico de entrada y Parallax vertical interno.
 */
export function Photo({
  src,
  alt,
  aspect = "4/3",
  sizes,
  priority = false,
  zoomOnHover = false,
  reveal = "none",
  revealDelay = 0,
  revealTrigger = "inView",
  parallax = false,
  surface = "bone",
  className,
  imgClassName,
}: PhotoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const inView = useInView(containerRef, VIEWPORT_ONCE);

  const enableReveal = reveal !== "none" && !prefersReducedMotion;
  const enableParallax = parallax && !prefersReducedMotion;
  const isRevealed = !enableReveal || revealTrigger === "mount" || inView;
  const initialShutter = getInitialShutter(reveal);

  const imageNode = (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cx(
        "object-cover object-center",
        zoomOnHover &&
          "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]",
        imgClassName,
      )}
    />
  );

  return (
    <div
      ref={containerRef}
      className={cx(
        "relative overflow-hidden rounded-none",
        surface === "ink" ? "bg-surface-elevated" : "bg-bone",
        ASPECT_CLASSES[aspect],
        className,
      )}
    >
      {/* Cortina / Máscara de revelado impulsada por containerRef */}
      <motion.div
        initial={enableReveal ? initialShutter : false}
        animate={isRevealed ? VISIBLE_SHUTTER : initialShutter}
        transition={{
          duration: 0.78,
          delay: revealDelay,
          ease: ARCHITECTURAL_EASE,
        }}
        className="relative h-full w-full will-change-transform"
      >
        {enableParallax ? (
          <ParallaxMediaLayer
            targetRef={containerRef}
            enableReveal={enableReveal}
            isRevealed={isRevealed}
            revealDelay={revealDelay}
          >
            {imageNode}
          </ParallaxMediaLayer>
        ) : (
          <motion.div
            initial={enableReveal ? { scale: 1.16 } : false}
            animate={
              enableReveal
                ? isRevealed
                  ? { scale: 1 }
                  : { scale: 1.16 }
                : undefined
            }
            transition={{
              duration: 0.96,
              delay: revealDelay,
              ease: ARCHITECTURAL_EASE,
            }}
            className="relative h-full w-full will-change-transform"
          >
            {imageNode}
          </motion.div>
        )}

        {zoomOnHover ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-ink/0 transition-colors duration-500 group-hover:bg-ink/10"
          />
        ) : null}
      </motion.div>
    </div>
  );
}
