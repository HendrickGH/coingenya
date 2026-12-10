import { AlliancesBand } from "@/components/organisms/AlliancesBand";
import { FirmPhilosophyBand } from "@/components/organisms/FirmPhilosophyBand";
import { HeroSection } from "@/components/organisms/HeroSection";
import { MetricsBand } from "@/components/organisms/MetricsBand";
import { PinnedMethodology } from "@/components/organisms/PinnedMethodology";
import type {
  AboutPageContent,
  AllianceItemData,
  HomePageContent,
  MethodologyStep,
  SiteConfig,
} from "@/types/content";

interface AboutTemplateProps {
  site: SiteConfig;
  about: AboutPageContent;
  metrics: HomePageContent["metrics"];
  alliances: AllianceItemData[];
  methodology: MethodologyStep[];
  methodologyHeading: HomePageContent["sectionsCopy"];
}

/**
 * Plantilla de `/nosotros`: La Firma, filosofía, cifras, Clientes/Alianzas y metodología.
 */
export function AboutTemplate({
  site,
  about,
  metrics,
  alliances,
  methodology,
  methodologyHeading,
}: AboutTemplateProps) {
  return (
    <>
      <HeroSection
        variant="page"
        eyebrow={about.hero.eyebrow}
        headline={about.hero.heading}
        subheadline={about.hero.subheadline}
        image={about.hero.image}
      />

      <FirmPhilosophyBand about={about} tone="canvas" />

      <MetricsBand
        eyebrow={metrics.eyebrow}
        heading={metrics.heading}
        items={metrics.items}
        tone="bone"
      />

      <AlliancesBand
        id="alianzas"
        eyebrow={methodologyHeading.alliancesEyebrow}
        heading={methodologyHeading.alliancesHeading}
        body={methodologyHeading.alliancesBody}
        alliances={alliances}
        sectors={site.sectors}
        tone="ink"
      />

      <PinnedMethodology
        eyebrow={methodologyHeading.methodologyEyebrow}
        heading={methodologyHeading.methodologyHeading}
        body={methodologyHeading.methodologyBody}
        steps={methodology}
        tone="bone"
      />
    </>
  );
}
