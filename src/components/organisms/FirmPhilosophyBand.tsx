import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { LineDrawingFrame } from "@/components/atoms/LineDrawingFrame";
import { MaskText } from "@/components/atoms/MaskText";
import { Reveal } from "@/components/atoms/Reveal";
import { Rule } from "@/components/atoms/Rule";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { Text } from "@/components/atoms/Text";
import type { AboutPageContent } from "@/types/content";

interface FirmPhilosophyBandProps {
  about: AboutPageContent;
  tone?: SectionTone;
}

/**
 * Misión, visión y pilares de la firma para `/nosotros` con entradas direccionales,
 * trazado CAD y Pop in en pilares.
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
            <LineDrawingFrame className="h-full">
              <div className="h-full bg-bone p-8 sm:p-10">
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
            </LineDrawingFrame>
          </Reveal>

          <Reveal variant="right" delay={0.08} className="h-full">
            <LineDrawingFrame delay={0.14} className="h-full">
              <div className="h-full bg-bone p-8 sm:p-10">
                <Text variant="label" className="mb-3 block text-brand-navy">
                  Proyección
                </Text>
                <Heading as="h2" size="lg" className="mb-3">
                  <MaskText text={about.visionTitle} />
                </Heading>
                <Text variant="base" className="text-ink-muted">
                  {about.visionText}
                </Text>
              </div>
            </LineDrawingFrame>
          </Reveal>
        </div>

        <StaggerGroup
          stagger={0.08}
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {about.pillars.map((pillar, idx) => (
            <StaggerItem key={pillar.code} variant="pop" className="h-full">
              <LineDrawingFrame delay={0.06 + idx * 0.05} className="h-full">
                <div className="h-full bg-bone p-6 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1">
                  <span className="font-display text-xl font-semibold tabular-nums text-brand-navy">
                    {pillar.code}
                  </span>
                  <Rule className="my-3" />
                  <Heading as="h3" size="sm">
                    {pillar.title}
                  </Heading>
                  <Text variant="sm" className="mt-2 text-ink-muted">
                    {pillar.description}
                  </Text>
                </div>
              </LineDrawingFrame>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </Section>
  );
}
