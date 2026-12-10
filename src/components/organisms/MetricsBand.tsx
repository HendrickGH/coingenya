import { Container } from "@/components/atoms/Container";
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
 * Banda de cifras clave con cascada Stagger y contadores tabulares animables.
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
          stagger={0.08}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {items.map((metric) => (
            <StaggerItem key={metric.label} className="h-full">
              <StatItem
                metric={metric}
                tone={isDark ? "dark" : "light"}
                className="h-full"
              />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </Section>
  );
}
