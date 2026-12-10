import type { Transition, Variants } from "motion/react";

/**
 * Curva de desaceleracion arquitectonica inspirada en el trazo editorial
 * de desaceleracion asimetrica (ease-out quint suavizado).
 */
export const ARCHITECTURAL_EASE = [0.22, 1, 0.36, 1] as const;

export const ARCHITECTURAL_TRANSITION: Transition = {
  duration: 0.56,
  ease: ARCHITECTURAL_EASE,
};

export const TACTILE_SPRING: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.9,
};

export const POP_SPRING: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 22,
  mass: 0.85,
};

/**
 * Configuracion de viewport segura para secciones mas altas que un movil
 * (390x844): `amount: "some"` garantiza que ninguna seccion quede en opacity 0.
 */
export const VIEWPORT_ONCE = {
  once: true,
  amount: "some" as const,
};

export type RevealVariant = "up" | "left" | "right" | "scale" | "clip" | "fade";

export function buildRevealVariants(
  variant: RevealVariant = "up",
  delay = 0,
  duration = 0.56,
): Variants {
  const transition: Transition = {
    duration,
    delay,
    ease: ARCHITECTURAL_EASE,
  };

  switch (variant) {
    case "left":
      return {
        hidden: { opacity: 0, x: -24 },
        visible: { opacity: 1, x: 0, transition },
      };
    case "right":
      return {
        hidden: { opacity: 0, x: 24 },
        visible: { opacity: 1, x: 0, transition },
      };
    case "scale":
      return {
        hidden: { opacity: 0, scale: 0.95 },
        visible: { opacity: 1, scale: 1, transition },
      };
    case "clip":
      return {
        hidden: {
          opacity: 0,
          clipPath: "inset(14% 0% 0% 0%)",
          scale: 1.03,
        },
        visible: {
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          transition: {
            duration: Math.max(duration, 0.68),
            delay,
            ease: ARCHITECTURAL_EASE,
          },
        },
      };
    case "fade":
      return {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition },
      };
    case "up":
    default:
      return {
        hidden: { opacity: 0, y: 18 },
        visible: { opacity: 1, y: 0, transition },
      };
  }
}

export function buildStaggerContainerVariants(
  staggerChildren = 0.07,
  delayChildren = 0.04,
): Variants {
  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };
}
