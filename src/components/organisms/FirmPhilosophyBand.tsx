import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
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
 * Misión, visión y pilares de la firma para `/nosotros` con entradas direccionales y cascada.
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
            <div className="h-full bg-bone p-8 sm:p-10">
              <Text variant="label" className="mb-3 block text-brand-navy">
                Propósito
              </Text>
              <Heading as="h2" size="lg" className="mb-3">
                {about.missionTitle}
              </Heading>
              <Text variant="base" className="text-ink-muted">
                {about.missionText}
              </Text>
            </div>
          </Reveal>

          <Reveal variant="right" delay={0.08} className="h-full">
            <div className="h-full bg-bone p-8 sm:p-10">
              <Text variant="label" className="mb-3 block text-brand-navy">
                Proyección
              </Text>
              <Heading as="h2" size="lg" className="mb-3">
                {about.visionTitle}
              </Heading>
              <Text variant="base" className="text-ink-muted">
                {about.visionText}
              </Text>
            </div>
          </Reveal>
        </div>

        <StaggerGroup
          stagger={0.07}
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {about.pillars.map((pillar) => (
            <StaggerItem key={pillar.code} className="h-full">
              <div className="h-full bg-bone p-6 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1">
                <span className="font-display text-xl font-semibold tabular-nums text-brand-navy">
                  {pillar.code}
                </span>
                <Heading as="h3" size="sm" className="mt-3">
                  {pillar.title}
                </Heading>
                <Text variant="sm" className="mt-2 text-ink-muted">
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
