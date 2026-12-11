"use client";

import { useId, useMemo, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import type { PhotoReveal } from "@/components/atoms/Photo";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { ProjectCard } from "@/components/molecules/ProjectCard";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { Tabs, type TabOption } from "@/components/molecules/Tabs";
import { ProjectDossierModal } from "@/components/organisms/ProjectDossierModal";
import { buildDirectionalSlideVariants } from "@/lib/motion/presets";
import type { ProjectCategory, ProjectItem } from "@/types/content";

type FilterValue = "todos" | ProjectCategory;

interface ProjectsShowcaseProps {
  eyebrow: string;
  heading: string;
  body: string;
  projects: ProjectItem[];
  whatsappNumber: string;
  mode: "featured" | "catalog";
  tone?: SectionTone;
  ctaLabel?: string;
  ctaHref?: string;
}

const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  corporativo: "Corporativo",
  comercial: "Comercial & Hospitality",
  residencial: "Residencial",
  ingenieria: "Ingeniería MEP",
};

const PROJECT_REVEALS: PhotoReveal[] = ["up", "right", "left", "up"];
const tabSlideVariants = buildDirectionalSlideVariants(44);

/**
 * Muestra filtrable de proyectos con Direction-aware transition entre pestañas,
 * Reveal + Parallax independiente por fotografía y Shared element transition al expediente.
 */
export function ProjectsShowcase({
  eyebrow,
  heading,
  body,
  projects,
  whatsappNumber,
  mode,
  tone = "canvas",
  ctaLabel,
  ctaHref,
}: ProjectsShowcaseProps) {
  const groupId = useId();
  const prefersReducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<FilterValue>("todos");
  const [tabDirection, setTabDirection] = useState<number>(1);
  const [hasFiltered, setHasFiltered] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const tabOptions: TabOption<FilterValue>[] = useMemo(() => {
    const counts: Record<ProjectCategory, number> = {
      corporativo: 0,
      comercial: 0,
      residencial: 0,
      ingenieria: 0,
    };
    for (const p of projects) {
      counts[p.category]++;
    }

    const base: TabOption<FilterValue>[] = [
      { id: "todos", label: "Todos", count: projects.length },
    ];

    (Object.keys(CATEGORY_LABELS) as ProjectCategory[]).forEach((cat) => {
      if (counts[cat] > 0) {
        base.push({
          id: cat,
          label: CATEGORY_LABELS[cat],
          count: counts[cat],
        });
      }
    });

    return base;
  }, [projects]);

  const visibleProjects = useMemo(() => {
    if (mode === "featured") {
      return projects.slice(0, 4);
    }
    if (filter === "todos") return projects;
    return projects.filter((p) => p.category === filter);
  }, [filter, mode, projects]);

  const handleFilterChange = (next: FilterValue) => {
    const prevIdx = tabOptions.findIndex((t) => t.id === filter);
    const nextIdx = tabOptions.findIndex((t) => t.id === next);
    setTabDirection(nextIdx >= prevIdx ? 1 : -1);
    setHasFiltered(true);
    setFilter(next);
  };

  return (
    <Section id="obras" tone={tone} className="overflow-x-clip">
      <LayoutGroup id={`projects-${mode}-${groupId}`}>
        <Container>
          <SectionHeading
            eyebrow={eyebrow}
            heading={heading}
            body={body}
            action={
              ctaLabel && ctaHref ? (
                <Button href={ctaHref} variant="ghost" arrow>
                  {ctaLabel}
                </Button>
              ) : undefined
            }
            className="mb-10"
          />

          {mode === "catalog" && projects.length > 0 ? (
            <div className="mb-10">
              <Tabs
                options={tabOptions}
                activeId={filter}
                onChange={handleFilterChange}
                ariaLabel="Filtrar portafolio por especialidad"
              />
            </div>
          ) : null}

          {visibleProjects.length === 0 ? (
            <div className="bg-bone p-10 text-center text-sm text-ink-muted">
              No hay expedientes publicados en esta categoría por el momento.
            </div>
          ) : (
            <AnimatePresence mode="wait" custom={tabDirection}>
              <motion.div
                key={mode === "catalog" ? filter : "featured"}
                custom={tabDirection}
                variants={prefersReducedMotion ? undefined : tabSlideVariants}
                initial={hasFiltered && !prefersReducedMotion ? "enter" : false}
                animate="center"
                exit={prefersReducedMotion ? undefined : "exit"}
              >
                <StaggerGroup
                  trigger={hasFiltered ? "mount" : "inView"}
                  stagger={0.09}
                  delayChildren={0.03}
                  className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2"
                >
                  {visibleProjects.map((project, idx) => {
                    const isLeadWide =
                      mode === "catalog" &&
                      visibleProjects.length % 2 === 1 &&
                      idx === 0;
                    return (
                      <StaggerItem
                        key={project.slug}
                        variant="blur-up"
                        className={isLeadWide ? "md:col-span-2" : undefined}
                      >
                        <ProjectCard
                          project={project}
                          layout={isLeadWide ? "horizontal" : "vertical"}
                          aspect={mode === "featured" ? "16/10" : "4/3"}
                          sizes={
                            isLeadWide
                              ? "(max-width: 768px) 100vw, 60vw"
                              : "(max-width: 768px) 100vw, 50vw"
                          }
                          sharedLayout
                          reveal={PROJECT_REVEALS[idx % PROJECT_REVEALS.length]}
                          revealDelay={Math.min(idx * 0.08, 0.24)}
                          revealTrigger={hasFiltered ? "mount" : "inView"}
                          parallax
                          onSelect={setActiveProject}
                        />
                      </StaggerItem>
                    );
                  })}
                </StaggerGroup>
              </motion.div>
            </AnimatePresence>
          )}
        </Container>

        <ProjectDossierModal
          project={activeProject}
          whatsappNumber={whatsappNumber}
          onClose={() => setActiveProject(null)}
        />
      </LayoutGroup>
    </Section>
  );
}
