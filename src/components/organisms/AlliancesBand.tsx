import { Container } from "@/components/atoms/Container";
import { LineDrawingFrame } from "@/components/atoms/LineDrawingFrame";
import { MarqueeStrip } from "@/components/atoms/MarqueeStrip";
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
 * Banda de clientes y alianzas estratégicas con entrada Pop in, trazado CAD
 * y cinta Marquee continua pausable al hover.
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

  const marqueeItems = [
    ...alliances.map((a) => ({ label: a.name, kind: "client" as const })),
    ...sectors.map((s) => ({ label: s, kind: "sector" as const })),
  ];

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
          {alliances.map((alliance, idx) => (
            <StaggerItem key={alliance.slug} variant="pop" className="h-full">
              <LineDrawingFrame
                tone={isDark ? "dark" : "light"}
                delay={0.08 + idx * 0.05}
                className="h-full"
              >
                <AllianceItem
                  alliance={alliance}
                  tone={isDark ? "dark" : "light"}
                  className="h-full"
                />
              </LineDrawingFrame>
            </StaggerItem>
          ))}
        </StaggerGroup>

        {sectors.length > 0 ? (
          <div className="mt-10 space-y-5 pt-4">
            <StaggerGroup
              stagger={0.04}
              delayChildren={0.1}
              className="flex flex-wrap items-center gap-3"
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
                <StaggerItem key={sector} variant="pop">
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

            {marqueeItems.length > 0 ? (
              <MarqueeStrip
                speedSeconds={28}
                className={
                  isDark
                    ? "bg-surface-elevated/70 py-3"
                    : "bg-bone/80 py-3"
                }
              >
                {marqueeItems.map((entry, idx) => (
                  <div
                    key={`${entry.label}-${idx}`}
                    className="flex items-center gap-4 px-2"
                  >
                    <span
                      className={
                        entry.kind === "client"
                          ? isDark
                            ? "font-display text-xs font-semibold uppercase tracking-[0.14em] text-canvas"
                            : "font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink"
                          : isDark
                            ? "font-display text-xs uppercase tracking-[0.14em] text-brand-sand"
                            : "font-display text-xs uppercase tracking-[0.14em] text-brand-navy"
                      }
                    >
                      {entry.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={
                        isDark ? "h-1 w-1 bg-brand-sand/50" : "h-1 w-1 bg-brand-navy/40"
                      }
                    />
                  </div>
                ))}
              </MarqueeStrip>
            ) : null}
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
