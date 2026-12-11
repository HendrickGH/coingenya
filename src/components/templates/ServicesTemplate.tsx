import { ContactForm } from "@/components/organisms/ContactForm";
import { HeroSection } from "@/components/organisms/HeroSection";
import { ServicesOverview } from "@/components/organisms/ServicesOverview";
import type {
  ContactPageContent,
  ServiceItem,
  ServicesPageContent,
  SiteConfig,
} from "@/types/content";

interface ServicesTemplateProps {
  site: SiteConfig;
  page: ServicesPageContent;
  services: ServiceItem[];
  contact: ContactPageContent;
}

/**
 * Plantilla de `/servicios`: especialidades técnicas y división COINGENYA SERV.
 */
export function ServicesTemplate({
  site,
  page,
  services,
  contact,
}: ServicesTemplateProps) {
  const coreServices = services.filter((s) => s.division === "especialidad");
  const servDivision = services.filter((s) => s.division === "coingenya-serv");
  const heroImage =
    page.hero.image ?? coreServices[0]?.coverImage ?? services[0]?.coverImage;

  return (
    <>
      <HeroSection
        variant="page"
        eyebrow={page.hero.eyebrow}
        headline={page.hero.heading}
        subheadline={page.hero.subheadline}
        image={heroImage}
      />

      {coreServices.length > 0 ? (
        <ServicesOverview
          id="servicios"
          eyebrow={page.specialtiesEyebrow}
          heading={page.specialtiesHeading}
          body={page.specialtiesBody}
          services={coreServices}
          whatsappNumber={site.whatsappNumber}
          tone="canvas"
        />
      ) : null}

      {servDivision.length > 0 ? (
        <ServicesOverview
          id="coingenya-serv"
          eyebrow={page.servEyebrow}
          heading={page.servHeading}
          body={page.servBody}
          services={servDivision}
          whatsappNumber={site.whatsappNumber}
          tone={coreServices.length > 0 ? "bone" : "canvas"}
        />
      ) : null}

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
        tone={servDivision.length > 0 || coreServices.length === 0 ? "canvas" : "bone"}
        compact
      />
    </>
  );
}
