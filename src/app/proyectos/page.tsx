import type { Metadata } from "next";
import { ProjectsTemplate } from "@/components/templates/ProjectsTemplate";
import {
  getAllProjects,
  getContactContent,
  getProjectsPageContent,
  getSiteConfig,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Portafolio de Obras y Expedientes",
  description:
    "Explora proyectos ejecutados en corporativo, comercial, hospitality, residencial de alta gama e ingeniería HVAC/MEP con expedientes técnicos y galerías.",
  alternates: {
    canonical: "/proyectos",
  },
};

export default function ProyectosPage() {
  const site = getSiteConfig();
  const page = getProjectsPageContent();
  const projects = getAllProjects();
  const contact = getContactContent();

  return (
    <ProjectsTemplate
      site={site}
      page={page}
      projects={projects}
      contact={contact}
    />
  );
}
