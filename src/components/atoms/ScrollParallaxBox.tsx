"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

export interface ScrollParallaxBoxProps {
  children: ReactNode;
  yRange?: [number, number];
  scaleRange?: [number, number];
  className?: string;
}

/**
 * Contenedor acoplado al scroll (`Scroll-driven animation` + `Parallax`) que escala
 * y desplaza continuamente su contenido según su progreso en el viewport.
 */
export function ScrollParallaxBox({
  children,
  yRange = [20, -20],
  scaleRange = [1.05, 1],
  className,
}: ScrollParallaxBoxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], yRange);
  const scale = useTransform(scrollYProgress, [0, 0.55, 1], [
    scaleRange[0],
    scaleRange[1],
    scaleRange[1],
  ]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={prefersReducedMotion ? undefined : { y, scale }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
