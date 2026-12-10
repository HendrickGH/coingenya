"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { ProjectCard } from "@/components/molecules/ProjectCard";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { Tabs, type TabOption } from "@/components/molecules/Tabs";
import { ProjectDossierModal } from "@/components/organisms/ProjectDossierModal";
import { ARCHITECTURAL_EASE } from "@/lib/motion/presets";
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

/**
 * Muestra filtrable de proyectos con transición animada al cambiar categoría
 * y cascada Stagger en las tarjetas visibles.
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
  const prefersReducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<FilterValue>("todos");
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
    setHasFiltered(true);
    setFilter(next);
  };

  return (
    <Section id="obras" tone={tone}>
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

        {mode === "catalog" ? (
          <div className="mb-10">
            <Tabs
              options={tabOptions}
              activeId={filter}
              onChange={handleFilterChange}
              ariaLabel="Filtrar portafolio por especialidad"
            />
          </div>
        ) : null}

        <AnimatePresence mode="wait">
          <motion.div
            key={mode === "catalog" ? filter : "featured"}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
          >
            <StaggerGroup
              trigger={hasFiltered ? "mount" : "inView"}
              stagger={0.07}
              delayChildren={0.03}
              className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2"
            >
              {visibleProjects.map((project, idx) => (
                <StaggerItem key={project.slug}>
                  <ProjectCard
                    project={project}
                    aspect={idx < 2 ? "16/10" : "4/3"}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    onSelect={setActiveProject}
                  />
                </StaggerItem>
              ))}
            </StaggerGroup>
          </motion.div>
        </AnimatePresence>
      </Container>

      <ProjectDossierModal
        project={activeProject}
        whatsappNumber={whatsappNumber}
        onClose={() => setActiveProject(null)}
      />
    </Section>
  );
}
