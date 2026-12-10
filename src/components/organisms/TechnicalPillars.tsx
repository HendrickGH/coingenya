import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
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
 * con entradas horizontales alternadas y Reveal geométrico fotográfico.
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
                    <span className="font-display text-2xl font-semibold tabular-nums text-brand-navy">
                      {item.code}
                    </span>
                    <Text variant="label" className="text-brand-navy">
                      {item.tag}
                    </Text>
                  </div>

                  <Heading as="h3" size="lg">
                    {item.title}
                  </Heading>

                  <Text variant="base" className="text-ink-muted">
                    {item.description}
                  </Text>

                  <StaggerGroup stagger={0.05} delayChildren={0.1} className="space-y-2 pt-2">
                    {item.metrics.map((m) => (
                      <StaggerItem key={m}>
                        <div className="flex items-start gap-2.5 text-sm text-ink">
                          <Icon
                            name="check"
                            className="mt-0.5 h-4 w-4 text-brand-navy"
                          />
                          <span>{m}</span>
                        </div>
                      </StaggerItem>
                    ))}
                  </StaggerGroup>
                </Reveal>

                <Reveal
                  variant="clip"
                  delay={0.12}
                  className={
                    reversed ? "lg:order-1 lg:col-span-6" : "lg:col-span-6"
                  }
                >
                  <Photo
                    src={item.image.src}
                    alt={item.image.alt}
                    aspect="4/3"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    zoomOnHover
                  />
                </Reveal>
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
