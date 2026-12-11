import { AboutSplitBand } from "@/components/organisms/AboutSplitBand";
import { AlliancesBand } from "@/components/organisms/AlliancesBand";
import { CapabilitiesStrip } from "@/components/organisms/CapabilitiesStrip";
import { ContactHub } from "@/components/organisms/ContactHub";
import { HeroSection } from "@/components/organisms/HeroSection";
import { ProjectsShowcase } from "@/components/organisms/ProjectsShowcase";
import type {
  AllianceItemData,
  ContactPageContent,
  HomePageContent,
  ProjectItem,
  ServiceItem,
  SiteConfig,
} from "@/types/content";

interface LandingTemplateProps {
  site: SiteConfig;
  home: HomePageContent;
  services: ServiceItem[];
  projects: ProjectItem[];
  alliances: AllianceItemData[];
  contact: ContactPageContent;
}

/**
 * Plantilla concisa de la página principal (`/`): 6 bloques diferenciados
 * (Hero 80svh, Qué hacemos + comparativa 3D/Obra, 4 capacidades tipográficas,
 * Portafolio destacado, Alianzas y Contacto directo).
 */
export function LandingTemplate({
  site,
  home,
  services,
  projects,
  alliances,
  contact,
}: LandingTemplateProps) {
  const { sectionsCopy } = home;

  return (
    <>
      <HeroSection
        variant="home"
        eyebrow={home.hero.eyebrow}
        headline={home.hero.headline}
        subheadline={home.hero.subheadline}
        slides={home.hero.slides}
        primaryCtaLabel={home.hero.primaryCtaLabel}
        primaryCtaHref={home.hero.primaryCtaHref}
        secondaryCtaLabel={home.hero.secondaryCtaLabel}
        secondaryCtaHref={home.hero.secondaryCtaHref}
        proofLine={home.hero.proofLine}
      />

      <AboutSplitBand content={home.aboutSummary} tone="canvas" />

      <CapabilitiesStrip
        eyebrow={sectionsCopy.servicesEyebrow}
        heading={sectionsCopy.servicesHeading}
        body={sectionsCopy.servicesBody}
        services={services}
        tone="bone"
        ctaLabel="Ver detalle y alcances"
        ctaHref="/servicios"
      />

      <ProjectsShowcase
        eyebrow={sectionsCopy.projectsEyebrow}
        heading={sectionsCopy.projectsHeading}
        body={sectionsCopy.projectsBody}
        projects={projects}
        whatsappNumber={site.whatsappNumber}
        mode="featured"
        tone="canvas"
        ctaLabel="Explorar todo el portafolio"
        ctaHref="/proyectos"
      />

      <AlliancesBand
        eyebrow={sectionsCopy.alliancesEyebrow}
        heading={sectionsCopy.alliancesHeading}
        body={sectionsCopy.alliancesBody}
        alliances={alliances}
        sectors={site.sectors}
        tone="ink"
      />

      <ContactHub
        eyebrow={sectionsCopy.contactEyebrow}
        heading={sectionsCopy.contactHeading}
        description={sectionsCopy.contactBody}
        estimatorNotice={contact.estimatorNotice}
        clientSegments={contact.clientSegments}
        serviceOptions={contact.serviceOptions}
        timelineOptions={contact.timelineOptions}
        whatsappNumber={site.whatsappNumber}
        coverage={site.coverage}
        tone="bone"
        compact
        defaultTab="estimator"
      />
    </>
  );
}
