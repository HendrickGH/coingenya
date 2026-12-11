import { ContactForm } from "@/components/organisms/ContactForm";
import { HeroSection } from "@/components/organisms/HeroSection";
import { ProjectsShowcase } from "@/components/organisms/ProjectsShowcase";
import type {
  ContactPageContent,
  ProjectItem,
  ProjectsPageContent,
  SiteConfig,
} from "@/types/content";

interface ProjectsTemplateProps {
  site: SiteConfig;
  page: ProjectsPageContent;
  projects: ProjectItem[];
  contact: ContactPageContent;
}

/**
 * Plantilla de `/proyectos`: catálogo filtrable y visor de expediente en modal.
 */
export function ProjectsTemplate({
  site,
  page,
  projects,
  contact,
}: ProjectsTemplateProps) {
  const leadImage =
    page.hero.image ?? projects[0]?.wideCoverImage ?? projects[0]?.coverImage;

  return (
    <>
      <HeroSection
        variant="page"
        eyebrow={page.hero.eyebrow}
        headline={page.hero.heading}
        subheadline={page.hero.subheadline}
        image={leadImage}
      />

      <ProjectsShowcase
        eyebrow={page.catalogEyebrow}
        heading={page.catalogHeading}
        body={page.catalogBody}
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
