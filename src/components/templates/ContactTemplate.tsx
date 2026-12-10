import { AlliancesBand } from "@/components/organisms/AlliancesBand";
import { ContactForm } from "@/components/organisms/ContactForm";
import { HeroSection } from "@/components/organisms/HeroSection";
import type {
  AllianceItemData,
  ContactPageContent,
  HomePageContent,
  SiteConfig,
} from "@/types/content";

interface ContactTemplateProps {
  site: SiteConfig;
  contact: ContactPageContent;
  alliances: AllianceItemData[];
  sectionsCopy: HomePageContent["sectionsCopy"];
}

/**
 * Plantilla de `/contacto`: formulario placeholder EmailJS, socios directores y WhatsApp.
 */
export function ContactTemplate({
  site,
  contact,
  alliances,
  sectionsCopy,
}: ContactTemplateProps) {
  return (
    <>
      <HeroSection
        variant="page"
        eyebrow={contact.hero.eyebrow}
        headline={contact.hero.heading}
        subheadline={contact.hero.subheadline}
        image={contact.hero.image}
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
        directors={site.directors}
        tone="bone"
      />

      <AlliancesBand
        eyebrow={sectionsCopy.alliancesEyebrow}
        heading={sectionsCopy.alliancesHeading}
        body={sectionsCopy.alliancesBody}
        alliances={alliances}
        sectors={site.sectors}
        tone="canvas"
      />
    </>
  );
}
