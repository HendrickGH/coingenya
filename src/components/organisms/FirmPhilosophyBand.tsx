import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { MaskText } from "@/components/atoms/MaskText";
import { Reveal } from "@/components/atoms/Reveal";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { Text } from "@/components/atoms/Text";
import type { AboutPageContent } from "@/types/content";

interface FirmPhilosophyBandProps {
  about: AboutPageContent;
  tone?: SectionTone;
}

/**
 * Misión, visión y pilares de la firma para `/nosotros` sin numeración decorativa ni marcos repetidos.
 */
export function FirmPhilosophyBand({
  about,
  tone = "canvas",
}: FirmPhilosophyBandProps) {
  return (
    <Section tone={tone} className="overflow-x-clip">
      <Container>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Reveal variant="left" className="h-full">
            <div className="h-full border-t-2 border-brand-navy bg-ivory p-8 sm:p-10">
              <Text variant="label" className="mb-3 block text-brand-navy">
                Propósito
              </Text>
              <Heading as="h2" size="lg" className="mb-3">
                <MaskText text={about.missionTitle} />
              </Heading>
              <Text variant="base" className="text-ink-muted">
                {about.missionText}
              </Text>
            </div>
          </Reveal>

          <Reveal variant="right" delay={0.08} className="h-full">
            <div className="h-full border-t-2 border-brand-bronze bg-ivory p-8 sm:p-10">
              <Text variant="label" className="mb-3 block text-brand-bronze">
                Proyección
              </Text>
              <Heading as="h2" size="lg" className="mb-3">
                <MaskText text={about.visionTitle} />
              </Heading>
              <Text variant="base" className="text-ink-muted">
                {about.visionText}
              </Text>
            </div>
          </Reveal>
        </div>

        <StaggerGroup
          stagger={0.08}
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {about.pillars.map((pillar, idx) => (
            <StaggerItem key={`${pillar.title}-${idx}`} variant="pop" className="h-full">
              <div className="h-full border-t border-bone-line bg-bone/65 p-6 sm:p-7">
                <Heading as="h3" size="sm">
                  {pillar.title}
                </Heading>
                <Text variant="sm" className="mt-3 text-ink-muted">
                  {pillar.description}
                </Text>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </Section>
  );
}
