import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
import type { AboutPageContent } from "@/types/content";

interface FirmPhilosophyBandProps {
  about: AboutPageContent;
  tone?: SectionTone;
}

/**
 * Misión, visión y pilares de la firma para `/nosotros`.
 */
export function FirmPhilosophyBand({
  about,
  tone = "canvas",
}: FirmPhilosophyBandProps) {
  return (
    <Section tone={tone}>
      <Container>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="bg-bone p-8 sm:p-10">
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

          <div className="bg-bone p-8 sm:p-10">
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
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {about.pillars.map((pillar) => (
            <div key={pillar.code} className="bg-bone p-6">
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
          ))}
        </div>
      </Container>
    </Section>
  );
}
