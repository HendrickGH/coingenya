import { Container } from "@/components/atoms/Container";
import { LineDrawingFrame } from "@/components/atoms/LineDrawingFrame";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { StatItem } from "@/components/molecules/StatItem";
import type { MetricItem } from "@/types/content";

interface MetricsBandProps {
  eyebrow: string;
  heading: string;
  items: MetricItem[];
  tone?: SectionTone;
}

/**
 * Banda de cifras clave con entrada Pop in en cascada, marcos CAD y contadores tabulares.
 */
export function MetricsBand({
  eyebrow,
  heading,
  items,
  tone = "bone",
}: MetricsBandProps) {
  const isDark = tone === "ink";

  return (
    <Section tone={tone} density="compact">
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          tone={isDark ? "dark" : "light"}
          className="mb-10"
        />

        <StaggerGroup
          stagger={0.09}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {items.map((metric, idx) => (
            <StaggerItem key={metric.label} variant="pop" className="h-full">
              <LineDrawingFrame
                tone={isDark ? "dark" : "light"}
                delay={0.08 + idx * 0.05}
                className="h-full"
              >
                <StatItem
                  metric={metric}
                  tone={isDark ? "dark" : "light"}
                  className="h-full"
                />
              </LineDrawingFrame>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </Section>
  );
}
