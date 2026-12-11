import { HeroSection } from "@/components/organisms/HeroSection";
import { TechnicalPillars } from "@/components/organisms/TechnicalPillars";
import type { TechnicalPageContent } from "@/types/content";

interface TechnicalTemplateProps {
  technical: TechnicalPageContent;
}

/**
 * Plantilla de `/enfoque-tecnico`: preconstrucción BIM, MEP, sustentabilidad y biofilia.
 */
export function TechnicalTemplate({ technical }: TechnicalTemplateProps) {
  return (
    <>
      <HeroSection
        variant="page"
        eyebrow={technical.hero.eyebrow}
        headline={technical.hero.heading}
        subheadline={technical.hero.subheadline}
        image={technical.hero.image}
      />

      <TechnicalPillars
        eyebrow={technical.introEyebrow}
        heading={technical.introHeading}
        body={technical.introBody}
        disciplines={technical.disciplines}
        tone="canvas"
        ctaLabel="Ver metodología de obra"
        ctaHref="/nosotros#metodologia"
      />
    </>
  );
}
