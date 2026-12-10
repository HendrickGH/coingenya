import { Container } from "@/components/atoms/Container";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { Text } from "@/components/atoms/Text";
import { AllianceItem } from "@/components/molecules/AllianceItem";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import type { AllianceItemData } from "@/types/content";

interface AlliancesBandProps {
  id?: string;
  eyebrow: string;
  heading: string;
  body: string;
  alliances: AllianceItemData[];
  sectors: string[];
  tone?: SectionTone;
}

/**
 * Banda de clientes, alianzas estratégicas y sectores atendidos con Stagger secuencial.
 */
export function AlliancesBand({
  id = "alianzas",
  eyebrow,
  heading,
  body,
  alliances,
  sectors,
  tone = "ink",
}: AlliancesBandProps) {
  const isDark = tone === "ink";

  return (
    <Section id={id} tone={tone}>
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          body={body}
          tone={isDark ? "dark" : "light"}
          className="mb-12"
        />

        <StaggerGroup
          stagger={0.07}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {alliances.map((alliance) => (
            <StaggerItem key={alliance.slug} className="h-full">
              <AllianceItem
                alliance={alliance}
                tone={isDark ? "dark" : "light"}
                className="h-full"
              />
            </StaggerItem>
          ))}
        </StaggerGroup>

        {sectors.length > 0 ? (
          <StaggerGroup
            stagger={0.04}
            delayChildren={0.12}
            className="mt-10 flex flex-wrap items-center gap-3 pt-4"
          >
            <StaggerItem>
              <Text
                as="span"
                variant="label"
                className={isDark ? "text-brand-sand" : "text-brand-navy"}
              >
                Sectores clave:
              </Text>
            </StaggerItem>
            {sectors.map((sector) => (
              <StaggerItem key={sector} variant="scale">
                <span
                  className={
                    isDark
                      ? "inline-block bg-surface-elevated px-3.5 py-2 text-xs text-canvas/85"
                      : "inline-block bg-bone px-3.5 py-2 text-xs text-ink"
                  }
                >
                  {sector}
                </span>
              </StaggerItem>
            ))}
          </StaggerGroup>
        ) : null}
      </Container>
    </Section>
  );
}
