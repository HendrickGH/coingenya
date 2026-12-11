"use client";

import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { LineDrawingFrame } from "@/components/atoms/LineDrawingFrame";
import {
  Photo,
  type PhotoAspect,
  type PhotoReveal,
} from "@/components/atoms/Photo";
import { Text } from "@/components/atoms/Text";
import { TACTILE_SPRING } from "@/lib/motion/presets";
import type { ProjectItem } from "@/types/content";

interface ProjectCardProps {
  project: ProjectItem;
  aspect?: PhotoAspect;
  sizes?: string;
  sharedLayout?: boolean;
  reveal?: PhotoReveal;
  revealDelay?: number;
  revealTrigger?: "inView" | "mount";
  parallax?: boolean;
  onSelect: (project: ProjectItem) => void;
  className?: string;
}

/**
 * Tarjeta interactiva de proyecto con Reveal de obturador + Parallax interno,
 * Shared element transition hacia el expediente y trazado CAD.
 */
export function ProjectCard({
  project,
  aspect = "4/3",
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw",
  sharedLayout = false,
  reveal = "up",
  revealDelay = 0,
  revealTrigger = "inView",
  parallax = true,
  onSelect,
  className,
}: ProjectCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const media =
    aspect === "16/10" && project.wideCoverImage
      ? project.wideCoverImage
      : project.coverImage;

  return (
    <article className={cx("group flex flex-col", className)}>
      <motion.button
        type="button"
        onClick={() => onSelect(project)}
        whileHover={prefersReducedMotion ? undefined : { y: -6 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
        transition={TACTILE_SPRING}
        className="flex w-full flex-col text-left cursor-pointer"
        aria-label={`Ver expediente de ${project.title}`}
      >
        <LineDrawingFrame tone="light" delay={0.08 + revealDelay} className="w-full">
          <motion.div
            layoutId={
              sharedLayout && !prefersReducedMotion
                ? `project-cover-${project.slug}`
                : undefined
            }
            transition={TACTILE_SPRING}
            className="w-full"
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
          </motion.div>
        </LineDrawingFrame>

        <div className="flex flex-1 flex-col gap-2 pt-5">
          <div className="flex items-center justify-between gap-4">
            <Text variant="label" className="text-brand-navy">
              {project.categoryLabel}
            </Text>
            <Text variant="label" className="text-ink-muted">
              {project.year}
            </Text>
          </div>

          <Heading
            as="h3"
            size="lg"
            className="text-ink transition-colors group-hover:text-brand-navy"
          >
            {project.title}
          </Heading>

          <Text variant="sm" className="line-clamp-2 text-ink-muted">
            {project.summary}
          </Text>

          <span className="mt-2 inline-flex min-h-[44px] items-center gap-2 font-display text-xs uppercase tracking-[0.12em] font-semibold text-ink transition-colors group-hover:text-brand-navy">
            <span>Ver expediente</span>
            <Icon
              name="arrow-right"
              className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5"
            />
          </span>
        </div>
      </motion.button>
    </article>
  );
}
