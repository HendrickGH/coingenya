import { AnimatedCheck } from "@/components/atoms/AnimatedCheck";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { LineDrawingFrame } from "@/components/atoms/LineDrawingFrame";
import { MaskText } from "@/components/atoms/MaskText";
import { Photo } from "@/components/atoms/Photo";
import { Reveal } from "@/components/atoms/Reveal";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { Text } from "@/components/atoms/Text";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import type { TechnicalDiscipline } from "@/types/content";

interface TechnicalPillarsProps {
  eyebrow: string;
  heading: string;
  body: string;
  disciplines: TechnicalDiscipline[];
  tone?: SectionTone;
}

/**
 * Pilares alternados de enfoque técnico BIM, MEP, sustentabilidad y biofilia
 * con Parallax interno en fotografías, Reveal direccional, MaskText y marcos CAD.
 */
export function TechnicalPillars({
  eyebrow,
  heading,
  body,
  disciplines,
  tone = "canvas",
}: TechnicalPillarsProps) {
  return (
    <Section tone={tone} className="overflow-x-clip">
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          body={body}
          className="mb-16"
        />

        <div className="space-y-16 lg:space-y-24">
          {disciplines.map((item, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <div
                key={item.code}
                className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
              >
                <Reveal
                  variant={reversed ? "right" : "left"}
                  className={
                    reversed
                      ? "space-y-5 lg:order-2 lg:col-span-6"
                      : "space-y-5 lg:col-span-6"
                  }
                >
                  <div className="flex items-baseline gap-4">
                    <Reveal variant="pop">
                      <span className="font-display text-2xl font-semibold tabular-nums text-brand-navy">
                        {item.code}
                      </span>
                    </Reveal>
                    <Text variant="label" className="text-brand-navy">
                      {item.tag}
                    </Text>
                  </div>

                  <Heading as="h3" size="lg">
                    <MaskText text={item.title} />
                  </Heading>

                  <Text variant="base" className="text-ink-muted">
                    {item.description}
                  </Text>

                  <StaggerGroup
                    stagger={0.06}
                    delayChildren={0.1}
                    className="space-y-2 pt-2"
                  >
                    {item.metrics.map((m, mIdx) => (
                      <StaggerItem key={m}>
                        <div className="flex items-start gap-2.5 text-sm text-ink">
                          <AnimatedCheck delay={0.05 * mIdx} className="mt-0.5" />
                          <span>{m}</span>
                        </div>
                      </StaggerItem>
                    ))}
                  </StaggerGroup>
                </Reveal>

                <div
                  className={
                    reversed ? "lg:order-1 lg:col-span-6" : "lg:col-span-6"
                  }
                >
                  <LineDrawingFrame delay={0.14}>
                    <Photo
                      src={item.image.src}
                      alt={item.image.alt}
                      aspect="4/3"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      reveal={reversed ? "left" : "right"}
                      revealDelay={0.08}
                      parallax
                      zoomOnHover
                    />
                  </LineDrawingFrame>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
