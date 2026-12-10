"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  buildRevealVariants,
  buildStaggerContainerVariants,
  VIEWPORT_ONCE,
  type RevealVariant,
} from "@/lib/motion/presets";

export interface StaggerGroupProps {
  children: ReactNode;
  stagger?: number;
  delayChildren?: number;
  trigger?: "inView" | "mount";
  className?: string;
}

export function StaggerGroup({
  children,
  stagger = 0.07,
  delayChildren = 0.04,
  trigger = "inView",
  className,
}: StaggerGroupProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={
        prefersReducedMotion
          ? undefined
          : buildStaggerContainerVariants(stagger, delayChildren)
      }
      initial={prefersReducedMotion ? false : "hidden"}
      animate={
        prefersReducedMotion
          ? undefined
          : trigger === "mount"
            ? "visible"
            : undefined
      }
      whileInView={
        prefersReducedMotion
          ? undefined
          : trigger === "inView"
            ? "visible"
            : undefined
      }
      viewport={trigger === "inView" ? VIEWPORT_ONCE : undefined}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerItemProps {
  children: ReactNode;
  variant?: RevealVariant;
  className?: string;
}

export function StaggerItem({
  children,
  variant = "up",
  className,
}: StaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={
        prefersReducedMotion ? undefined : buildRevealVariants(variant, 0, 0.5)
      }
    >
      {children}
    </motion.div>
  );
}
