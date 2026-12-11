import type { TargetAndTransition, Transition, Variants } from "motion/react";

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
  stiffness: 400,
  damping: 30,
  mass: 0.85,
};

export const POP_SPRING: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 22,
  mass: 0.85,
};

export const OVERSHOOT_POP_SPRING: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 16,
  mass: 0.82,
};

/**
 * Configuracion de viewport segura para secciones mas altas que un movil
 * (390x844): `amount: "some"` garantiza que ninguna seccion quede en opacity 0.
 */
export const VIEWPORT_ONCE = {
  once: true,
  amount: "some" as const,
};

export type RevealVariant =
  | "up"
  | "left"
  | "right"
  | "scale"
  | "clip"
  | "fade"
  | "pop"
  | "blur-up";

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
        hidden: { opacity: 0, x: -32 },
        visible: { opacity: 1, x: 0, transition },
      };
    case "right":
      return {
        hidden: { opacity: 0, x: 32 },
        visible: { opacity: 1, x: 0, transition },
      };
    case "scale":
      return {
        hidden: { opacity: 0, scale: 0.94 },
        visible: { opacity: 1, scale: 1, transition },
      };
    case "pop":
      return {
        hidden: { opacity: 0, scale: 0.86, y: 14 },
        visible: {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: { ...OVERSHOOT_POP_SPRING, delay },
        },
      };
    case "blur-up":
      return {
        hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
        visible: {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          transition,
        },
      };
    case "clip":
      return {
        hidden: {
          opacity: 0,
          clipPath: "inset(100% 0% 0% 0%)",
          scale: 1.06,
          filter: "blur(4px)",
        },
        visible: {
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          filter: "blur(0px)",
          transition: {
            duration: Math.max(duration, 0.72),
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
        hidden: { opacity: 0, y: 22 },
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

export function buildDirectionalSlideVariants(distance = 84): Variants {
  return {
    enter: (direction: number) => ({
      opacity: 0,
      x: direction >= 0 ? distance : -distance,
      scale: 0.97,
      filter: "blur(4px)",
    }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        duration: 0.34,
        ease: ARCHITECTURAL_EASE,
      },
    },
    exit: (direction: number) => ({
      opacity: 0,
      x: direction >= 0 ? -distance : distance,
      scale: 0.97,
      filter: "blur(4px)",
      transition: {
        duration: 0.24,
        ease: ARCHITECTURAL_EASE,
      },
    }),
  };
}

export const SHAKE_WIGGLE_ANIMATE: TargetAndTransition = {
  x: [0, -10, 9, -6, 4, 0],
  transition: { duration: 0.42, ease: "easeInOut" },
};
