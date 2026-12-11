import { cx } from "@/lib/cx";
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
 * Banda de clientes y alianzas estratégicas con entrada Pop in y listado limpio de sectores.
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
          stagger={0.08}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {alliances.map((alliance) => (
            <StaggerItem key={alliance.slug} variant="pop" className="h-full">
              <AllianceItem
                alliance={alliance}
                tone={isDark ? "dark" : "light"}
                className="h-full"
              />
            </StaggerItem>
          ))}
        </StaggerGroup>

        {sectors.length > 0 ? (
          <div
            className={cx(
              "mt-10 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-baseline sm:gap-6",
              isDark ? "border-white/10" : "border-bone-line",
            )}
          >
            <Text
              as="span"
              variant="label"
              className={cx(
                "shrink-0",
                isDark ? "text-brand-sand" : "text-brand-navy",
              )}
            >
              Sectores clave
            </Text>
            <p
              className={cx(
                "text-sm leading-relaxed",
                isDark ? "text-canvas/80" : "text-ink-muted",
              )}
            >
              {sectors.join(" · ")}
            </p>
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
