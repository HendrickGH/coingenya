"use client";

import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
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
 * botón semántico estirado y Shared element transition hacia el expediente.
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
    <motion.article
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      transition={TACTILE_SPRING}
      className={cx(
        "group relative flex flex-col transition-transform active:scale-[0.985] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-navy has-[:focus-visible]:outline-offset-4",
        className,
      )}
    >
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

      <div className="flex flex-1 flex-col gap-2 pt-5">
        <div className="flex items-center justify-between gap-4">
          <Text variant="label" className="text-brand-navy">
            {project.categoryLabel}
          </Text>
          <Text variant="label" className="text-ink-muted">
            {project.year}
          </Text>
        </div>

        <Heading as="h3" size="lg">
          <button
            type="button"
            onClick={() => onSelect(project)}
            aria-label={`Ver expediente de ${project.title}`}
            className="text-left text-ink transition-colors group-hover:text-brand-navy focus:outline-none after:absolute after:inset-0 after:z-10 cursor-pointer"
          >
            {project.title}
          </button>
        </Heading>

        <Text variant="sm" className="line-clamp-2 text-ink-muted">
          {project.summary}
        </Text>

        <span
          aria-hidden="true"
          className="mt-2 inline-flex min-h-[44px] items-center gap-2 font-display text-xs uppercase tracking-[0.12em] font-semibold text-ink-muted transition-colors group-hover:text-brand-navy"
        >
          <span>Ver expediente</span>
          <Icon
            name="arrow-right"
            className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5"
          />
        </span>
      </div>
    </motion.article>
  );
}
