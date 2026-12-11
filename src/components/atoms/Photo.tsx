"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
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

function getShutterVariants(reveal: PhotoReveal, delay: number): Variants | undefined {
  const transition = { duration: 0.76, delay, ease: ARCHITECTURAL_EASE };
  switch (reveal) {
    case "up":
      return {
        hidden: { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.2 },
        visible: { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, transition },
      };
    case "left":
      return {
        hidden: { clipPath: "inset(0% 100% 0% 0%)", opacity: 0.2 },
        visible: { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, transition },
      };
    case "right":
      return {
        hidden: { clipPath: "inset(0% 0% 0% 100%)", opacity: 0.2 },
        visible: { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, transition },
      };
    case "zoom":
      return {
        hidden: { scale: 0.9, opacity: 0 },
        visible: { scale: 1, opacity: 1, transition },
      };
    case "none":
    default:
      return undefined;
  }
}

/**
 * Wrapper único sobre `next/image` con geometría ortogonal `0px`,
 * soporte opcional a Reveal por máscara (`clipPath`), de-zoom óptico de entrada,
 * Parallax interno acoplado al scroll y zoom pronunciado al hover.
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

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  const enableReveal = reveal !== "none" && !prefersReducedMotion;
  const enableParallax = parallax && !prefersReducedMotion;
  const shutterVariants = enableReveal
    ? getShutterVariants(reveal, revealDelay)
    : undefined;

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
      {/* Cortina / Máscara de revelado de entrada */}
      <motion.div
        variants={shutterVariants}
        initial={enableReveal ? "hidden" : false}
        animate={
          enableReveal && revealTrigger === "mount" ? "visible" : undefined
        }
        whileInView={
          enableReveal && revealTrigger === "inView" ? "visible" : undefined
        }
        viewport={
          enableReveal && revealTrigger === "inView" ? VIEWPORT_ONCE : undefined
        }
        className="relative h-full w-full will-change-transform"
      >
        {/* Capa interna de de-zoom óptico + Parallax vertical continuo al scrollear */}
        <motion.div
          initial={enableReveal ? { scale: 1.16 } : false}
          animate={
            enableReveal && revealTrigger === "mount"
              ? { scale: 1 }
              : undefined
          }
          whileInView={
            enableReveal && revealTrigger === "inView"
              ? { scale: 1 }
              : undefined
          }
          viewport={
            enableReveal && revealTrigger === "inView"
              ? VIEWPORT_ONCE
              : undefined
          }
          transition={
            enableReveal
              ? { duration: 0.96, delay: revealDelay, ease: ARCHITECTURAL_EASE }
              : undefined
          }
          style={enableParallax ? { y: parallaxY } : undefined}
          className={cx(
            "will-change-transform",
            enableParallax
              ? "absolute -inset-y-[8%] inset-x-0"
              : "relative h-full w-full",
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
                "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08]",
              imgClassName,
            )}
          />
        </motion.div>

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
