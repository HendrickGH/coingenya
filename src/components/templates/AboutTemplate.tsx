import { AlliancesBand } from "@/components/organisms/AlliancesBand";
import { FirmPhilosophyBand } from "@/components/organisms/FirmPhilosophyBand";
import { HeroSection } from "@/components/organisms/HeroSection";
import { MetricsBand } from "@/components/organisms/MetricsBand";
import { PinnedMethodology } from "@/components/organisms/PinnedMethodology";
import { TestimonialsBand } from "@/components/organisms/TestimonialsBand";
import type {
  AboutPageContent,
  AllianceItemData,
  HomePageContent,
  MethodologyStep,
  SiteConfig,
  TestimonialItem,
} from "@/types/content";

interface AboutTemplateProps {
  site: SiteConfig;
  about: AboutPageContent;
  metrics: HomePageContent["metrics"];
  alliances: AllianceItemData[];
  testimonials: TestimonialItem[];
  methodology: MethodologyStep[];
  methodologyHeading: HomePageContent["sectionsCopy"];
}

/**
 * Plantilla de `/nosotros`: La Firma, filosofía, cifras, Alianzas, Testimonios y metodología.
 */
export function AboutTemplate({
  site,
  about,
  metrics,
  alliances,
  testimonials,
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

      <TestimonialsBand
        eyebrow={methodologyHeading.testimonialsEyebrow}
        heading={methodologyHeading.testimonialsHeading}
        body={methodologyHeading.testimonialsBody}
        testimonials={testimonials}
        tone="canvas"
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
