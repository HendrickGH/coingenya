import { ContactHub } from "@/components/organisms/ContactHub";
import { FaqBand } from "@/components/organisms/FaqBand";
import { HeroSection } from "@/components/organisms/HeroSection";
import type { ContactPageContent, SiteConfig } from "@/types/content";

interface ContactTemplateProps {
  site: SiteConfig;
  contact: ContactPageContent;
}

/**
 * Plantilla de `/contacto`: concentrador de cotización/solicitud, directorio de socios y FAQ comercial.
 */
export function ContactTemplate({ site, contact }: ContactTemplateProps) {
  const brandInfo = {
    brandName: site.brandName,
    tagline: site.tagline,
    logoPath: site.logoLightGround,
    coverage: site.coverage,
    phoneDisplay: site.directors[0]?.phone.split("·")[0]?.trim() || undefined,
    email: site.directors[0]?.email,
  };

  return (
    <>
      <HeroSection
        variant="page"
        eyebrow={contact.hero.eyebrow}
        headline={contact.hero.heading}
        subheadline={contact.hero.subheadline}
        image={contact.hero.image}
      />

      <ContactHub
        eyebrow={contact.formEyebrow}
        heading={contact.formHeading}
        description={contact.formDescription}
        estimatorNotice={contact.estimatorNotice}
        clientSegments={contact.clientSegments}
        serviceOptions={contact.serviceOptions}
        timelineOptions={contact.timelineOptions}
        whatsappNumber={site.whatsappNumber}
        coverage={site.coverage}
        brandInfo={brandInfo}
        directors={site.directors}
        tone="bone"
        defaultTab="estimator"
      />

      {contact.faqItems && contact.faqItems.length > 0 ? (
        <FaqBand
          eyebrow={contact.faqEyebrow ?? "Dudas Frecuentes"}
          heading={contact.faqHeading ?? "Claridad antes de iniciar"}
          items={contact.faqItems}
          tone="canvas"
        />
      ) : null}
    </>
  );
}
