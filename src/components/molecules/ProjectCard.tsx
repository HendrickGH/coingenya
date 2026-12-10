"use client";

import { cx } from "@/lib/cx";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Photo, type PhotoAspect } from "@/components/atoms/Photo";
import { Text } from "@/components/atoms/Text";
import type { ProjectItem } from "@/types/content";

interface ProjectCardProps {
  project: ProjectItem;
  aspect?: PhotoAspect;
  sizes?: string;
  onSelect: (project: ProjectItem) => void;
  className?: string;
}

/**
 * Tarjeta interactiva de proyecto sobre fondo limpio (`0px`), sin texto
 * sobre la fotografía en reposo.
 */
export function ProjectCard({
  project,
  aspect = "4/3",
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw",
  onSelect,
  className,
}: ProjectCardProps) {
  const media =
    aspect === "16/10" && project.wideCoverImage
      ? project.wideCoverImage
      : project.coverImage;

  return (
    <article className={cx("group flex flex-col", className)}>
      <button
        type="button"
        onClick={() => onSelect(project)}
        className="flex w-full flex-col text-left transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
        aria-label={`Ver expediente de ${project.title}`}
      >
        <Photo
          src={media.src}
          alt={media.alt}
          aspect={aspect}
          sizes={sizes}
          zoomOnHover
          className="w-full"
        />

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
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
            />
          </span>
        </div>
      </button>
    </article>
  );
}
