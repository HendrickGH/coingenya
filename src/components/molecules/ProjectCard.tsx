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
import { stripEditorialMarkup } from "@/lib/typography/editorial-spans";
import type { ProjectItem } from "@/types/content";

interface ProjectCardProps {
  project: ProjectItem;
  layout?: "vertical" | "horizontal";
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
  layout = "vertical",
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
  const isHorizontal = layout === "horizontal";
  const media =
    (aspect === "16/10" || aspect === "16/9" || isHorizontal) &&
    project.wideCoverImage
      ? project.wideCoverImage
      : project.coverImage;

  return (
    <motion.article
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      transition={TACTILE_SPRING}
      className={cx(
        "group relative flex h-full flex-col transition-transform active:scale-[0.985] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-navy has-[:focus-visible]:outline-offset-4",
        isHorizontal &&
          "border-t-2 border-brand-navy/35 bg-ivory md:grid md:grid-cols-12 md:items-stretch",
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
        className={cx("w-full", isHorizontal && "md:col-span-7")}
      >
        <Photo
          src={media.src}
          alt={media.alt}
          aspect={isHorizontal ? "16/10" : aspect}
          sizes={sizes}
          zoomOnHover
          reveal={reveal}
          revealDelay={revealDelay}
          revealTrigger={revealTrigger}
          parallax={parallax}
          className="h-full w-full"
        />
      </motion.div>

      <div
        className={cx(
          "flex flex-1 flex-col",
          isHorizontal ? "p-6 sm:p-8 lg:p-10 md:col-span-5" : "pt-5",
        )}
      >
        <div className="flex items-center justify-between gap-4">
          <Text variant="label" className="text-brand-navy">
            {project.categoryLabel}
          </Text>
          <Text variant="label" className="text-brand-bronze">
            {project.year}
          </Text>
        </div>

        <Heading
          as="h3"
          size={isHorizontal ? "xl" : "lg"}
          className={cx("mt-2.5", !isHorizontal && "md:min-h-[4rem]")}
        >
          <button
            type="button"
            onClick={() => onSelect(project)}
            aria-label={`Ver expediente de ${stripEditorialMarkup(project.title)}`}
            className="text-left text-ink transition-colors group-hover:text-brand-navy focus:outline-none after:absolute after:inset-0 after:z-10 cursor-pointer"
          >
            {project.title}
          </button>
        </Heading>

        <Text
          variant={isHorizontal ? "base" : "sm"}
          className={cx(
            "mt-3 text-ink-muted",
            isHorizontal ? "line-clamp-4" : "line-clamp-3",
          )}
        >
          {project.summary}
        </Text>

        <span
          aria-hidden="true"
          className="mt-auto inline-flex min-h-[44px] items-center gap-2 pt-5 font-display text-xs uppercase tracking-[0.14em] font-semibold text-ink-muted transition-colors group-hover:text-brand-navy"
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
