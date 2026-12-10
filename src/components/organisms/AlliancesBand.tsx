import { Container } from "@/components/atoms/Container";
import { Section, type SectionTone } from "@/components/atoms/Section";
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
 * Banda de clientes, alianzas estratégicas y sectores atendidos.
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {alliances.map((alliance) => (
            <AllianceItem
              key={alliance.slug}
              alliance={alliance}
              tone={isDark ? "dark" : "light"}
            />
          ))}
        </div>

        {sectors.length > 0 ? (
          <div className="mt-10 flex flex-wrap items-center gap-3 pt-4">
            <Text
              as="span"
              variant="label"
              className={isDark ? "text-brand-sand" : "text-brand-navy"}
            >
              Sectores clave:
            </Text>
            {sectors.map((sector) => (
              <span
                key={sector}
                className={
                  isDark
                    ? "bg-surface-elevated px-3.5 py-2 text-xs text-canvas/85"
                    : "bg-bone px-3.5 py-2 text-xs text-ink"
                }
              >
                {sector}
              </span>
            ))}
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
