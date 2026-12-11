import Link from "next/link";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { Text } from "@/components/atoms/Text";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { cx } from "@/lib/cx";
import type { ServiceItem } from "@/types/content";

interface CapabilitiesStripProps {
  id?: string;
  eyebrow: string;
  heading: string;
  body: string;
  services: ServiceItem[];
  tone?: SectionTone;
  ctaLabel?: string;
  ctaHref?: string;
}

/**
 * Resumen tipográfico conciso de capacidades en portada (sin tarjetas fotográficas
 * repetidas), conectado con el detalle completo en `/servicios`.
 */
export function CapabilitiesStrip({
  id = "servicios",
  eyebrow,
  heading,
  body,
  services,
  tone = "bone",
  ctaLabel,
  ctaHref,
}: CapabilitiesStripProps) {
  const isDark = tone === "ink";

  return (
    <Section id={id} tone={tone}>
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          body={body}
          tone={isDark ? "dark" : "light"}
          action={
            ctaLabel && ctaHref ? (
              <Button
                href={ctaHref}
                variant={isDark ? "inverse" : "ghost"}
                arrow
              >
                {ctaLabel}
              </Button>
            ) : undefined
          }
          className="mb-12 lg:mb-14"
        />

        <StaggerGroup
          stagger={0.08}
          className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4"
        >
          {services.map((service) => {
            const isServDivision = service.division === "coingenya-serv";
            const targetHref = isServDivision
              ? "/servicios#coingenya-serv"
              : "/servicios#servicios";

            return (
              <StaggerItem key={service.slug} variant="blur-up" className="h-full">
                <Link
                  href={targetHref}
                  className={cx(
                    "group flex h-full flex-col border-t-2 pt-6 transition-colors duration-200",
                    isServDivision
                      ? "border-brand-bronze hover:border-brand-navy"
                      : "border-brand-navy/35 hover:border-brand-navy",
                  )}
                >
                  <div className="flex items-start sm:min-h-[2rem]">
                    <Text
                      as="span"
                      variant="label"
                      className={
                        isServDivision ? "text-brand-bronze" : "text-brand-navy"
                      }
                    >
                      {service.eyebrow}
                    </Text>
                  </div>

                  <Heading
                    as="h3"
                    size="md"
                    className="mt-2.5 text-ink transition-colors group-hover:text-brand-navy lg:min-h-[3.5rem]"
                  >
                    {service.title}
                  </Heading>

                  <Text variant="sm" className="mt-3 text-ink-muted">
                    {service.summary}
                  </Text>

                  <span
                    aria-hidden="true"
                    className="mt-auto inline-flex items-center gap-1.5 pt-5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted transition-colors group-hover:text-brand-navy"
                  >
                    <span>Ver detalle</span>
                    <Icon
                      name="arrow-right"
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1.5"
                    />
                  </span>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </Container>
    </Section>
  );
}
