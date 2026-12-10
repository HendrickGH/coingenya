import { AboutSplitBand } from "@/components/organisms/AboutSplitBand";
import { AlliancesBand } from "@/components/organisms/AlliancesBand";
import { ContactForm } from "@/components/organisms/ContactForm";
import { HeroSection } from "@/components/organisms/HeroSection";
import { MetricsBand } from "@/components/organisms/MetricsBand";
import { PinnedMethodology } from "@/components/organisms/PinnedMethodology";
import { ProjectsShowcase } from "@/components/organisms/ProjectsShowcase";
import { ServicesOverview } from "@/components/organisms/ServicesOverview";
import { TestimonialsBand } from "@/components/organisms/TestimonialsBand";
import type {
  AllianceItemData,
  ContactPageContent,
  HomePageContent,
  MethodologyStep,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
} from "@/types/content";

interface LandingTemplateProps {
  site: SiteConfig;
  home: HomePageContent;
  services: ServiceItem[];
  projects: ProjectItem[];
  methodology: MethodologyStep[];
  alliances: AllianceItemData[];
  testimonials: TestimonialItem[];
  contact: ContactPageContent;
}

/**
 * Plantilla de la página principal (`/`) con los 9 bloques solicitados en el brief.
 */
export function LandingTemplate({
  site,
  home,
  services,
  projects,
  methodology,
  alliances,
  testimonials,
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
      />

      <AboutSplitBand content={home.aboutSummary} tone="canvas" />

      <MetricsBand
        eyebrow={home.metrics.eyebrow}
        heading={home.metrics.heading}
        items={home.metrics.items}
        tone="bone"
      />

      <ServicesOverview
        eyebrow={sectionsCopy.servicesEyebrow}
        heading={sectionsCopy.servicesHeading}
        body={sectionsCopy.servicesBody}
        services={services}
        whatsappNumber={site.whatsappNumber}
        tone="canvas"
        ctaLabel="Ver detalle por especialidad"
        ctaHref="/servicios"
      />

      <ProjectsShowcase
        eyebrow={sectionsCopy.projectsEyebrow}
        heading={sectionsCopy.projectsHeading}
        body={sectionsCopy.projectsBody}
        projects={projects}
        whatsappNumber={site.whatsappNumber}
        mode="featured"
        tone="bone"
        ctaLabel="Explorar todo el portafolio"
        ctaHref="/proyectos"
      />

      <PinnedMethodology
        eyebrow={sectionsCopy.methodologyEyebrow}
        heading={sectionsCopy.methodologyHeading}
        body={sectionsCopy.methodologyBody}
        steps={methodology}
        tone="canvas"
      />

      <AlliancesBand
        eyebrow={sectionsCopy.alliancesEyebrow}
        heading={sectionsCopy.alliancesHeading}
        body={sectionsCopy.alliancesBody}
        alliances={alliances}
        sectors={site.sectors}
        tone="ink"
      />

      <TestimonialsBand
        eyebrow={sectionsCopy.testimonialsEyebrow}
        heading={sectionsCopy.testimonialsHeading}
        body={sectionsCopy.testimonialsBody}
        testimonials={testimonials}
        tone="canvas"
      />

      <ContactForm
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
      />
    </>
  );
}
