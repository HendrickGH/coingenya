import { ContactForm } from "@/components/organisms/ContactForm";
import { HeroSection } from "@/components/organisms/HeroSection";
import { ProjectsShowcase } from "@/components/organisms/ProjectsShowcase";
import type {
  ContactPageContent,
  ProjectItem,
  SiteConfig,
} from "@/types/content";

interface ProjectsTemplateProps {
  site: SiteConfig;
  projects: ProjectItem[];
  contact: ContactPageContent;
}

/**
 * Plantilla de `/proyectos`: catálogo filtrable y visor de expediente en modal.
 */
export function ProjectsTemplate({
  site,
  projects,
  contact,
}: ProjectsTemplateProps) {
  const leadImage =
    projects[0]?.wideCoverImage ?? projects[0]?.coverImage;

  return (
    <>
      <HeroSection
        variant="page"
        eyebrow="Portafolio Curado"
        headline="Obras y expedientes técnicos verificados en campo."
        subheadline="Explora proyectos ejecutados en los sectores corporativo, comercial, residencial e infraestructura electromecánica."
        image={leadImage}
      />

      <ProjectsShowcase
        eyebrow="Catálogo de Obra"
        heading="Proyectos por especialidad"
        body="Filtra por sector y abre cualquier expediente para revisar la ficha técnica, memoria descriptiva y galería de proceso."
        projects={projects}
        whatsappNumber={site.whatsappNumber}
        mode="catalog"
        tone="canvas"
      />

      <ContactForm
        eyebrow={contact.formEyebrow}
        heading={contact.formHeading}
        description={contact.formDescription}
        estimatorNotice={contact.estimatorNotice}
        clientSegments={contact.clientSegments}
        serviceOptions={contact.serviceOptions}
        timelineOptions={contact.timelineOptions}
        whatsappNumber={site.whatsappNumber}
        coverage={site.coverage}
        tone="bone"
        compact
      />
    </>
  );
}
