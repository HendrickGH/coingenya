import { AnimatedCheck } from "@/components/atoms/AnimatedCheck";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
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
  ctaLabel?: string;
  ctaHref?: string;
}

/**
 * Pilares alternados de enfoque técnico BIM, MEP, sustentabilidad y biofilia
 * con Parallax interno en fotografías, Reveal direccional y MaskText.
 */
export function TechnicalPillars({
  eyebrow,
  heading,
  body,
  disciplines,
  tone = "canvas",
  ctaLabel,
  ctaHref,
}: TechnicalPillarsProps) {
  return (
    <Section tone={tone} className="overflow-x-clip">
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          body={body}
          action={
            ctaLabel && ctaHref ? (
              <Button href={ctaHref} variant="ghost" arrow>
                {ctaLabel}
              </Button>
            ) : undefined
          }
          className="mb-16"
        />

        <div className="space-y-16 lg:space-y-24">
          {disciplines.map((item, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <div
                key={`${item.title}-${idx}`}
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
                  <Text variant="label" className="block text-brand-bronze">
                    {item.tag}
                  </Text>

                  <Heading as="h3" size="lg">
                    <MaskText text={item.title} tone="light" />
                  </Heading>

                  <Text variant="base" className="text-ink-muted">
                    {item.description}
                  </Text>

                  <StaggerGroup
                    stagger={0.06}
                    delayChildren={0.1}
                    className="space-y-2.5 pt-2"
                  >
                    {item.metrics.map((m, mIdx) => (
                      <StaggerItem key={`${m}-${mIdx}`}>
                        <div className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
                          <AnimatedCheck delay={0.05 * mIdx} className="mt-1" />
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
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
