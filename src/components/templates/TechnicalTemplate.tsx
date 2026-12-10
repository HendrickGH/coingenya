import { HeroSection } from "@/components/organisms/HeroSection";
import { PinnedMethodology } from "@/components/organisms/PinnedMethodology";
import { TechnicalPillars } from "@/components/organisms/TechnicalPillars";
import type {
  HomePageContent,
  MethodologyStep,
  TechnicalPageContent,
} from "@/types/content";

interface TechnicalTemplateProps {
  technical: TechnicalPageContent;
  methodology: MethodologyStep[];
  sectionsCopy: HomePageContent["sectionsCopy"];
}

/**
 * Plantilla de `/enfoque-tecnico`: preconstrucción BIM, MEP, sustentabilidad y biofilia.
 */
export function TechnicalTemplate({
  technical,
  methodology,
  sectionsCopy,
}: TechnicalTemplateProps) {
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
      />

      <PinnedMethodology
        eyebrow={sectionsCopy.methodologyEyebrow}
        heading={sectionsCopy.methodologyHeading}
        body={sectionsCopy.methodologyBody}
        steps={methodology}
        tone="bone"
      />
    </>
  );
}
