"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ServiceCard } from "@/components/molecules/ServiceCard";
import { ServiceScopeModal } from "@/components/organisms/ServiceScopeModal";
import type { ServiceItem } from "@/types/content";

interface ServicesOverviewProps {
  eyebrow: string;
  heading: string;
  body: string;
  services: ServiceItem[];
  whatsappNumber: string;
  tone?: SectionTone;
  ctaLabel?: string;
  ctaHref?: string;
}

/**
 * Catálogo modular de especialidades técnicas y división COINGENYA SERV.
 */
export function ServicesOverview({
  eyebrow,
  heading,
  body,
  services,
  whatsappNumber,
  tone = "canvas",
  ctaLabel,
  ctaHref,
}: ServicesOverviewProps) {
  const [selected, setSelected] = useState<ServiceItem | null>(null);
  const isDark = tone === "ink";

  return (
    <Section id="servicios" tone={tone}>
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

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {services.map((service) => (
            <ServiceCard
              key={service.slug}
              service={service}
              tone={isDark ? "dark" : "light"}
              onSelect={setSelected}
            />
          ))}
        </div>
      </Container>

      <ServiceScopeModal
        service={selected}
        whatsappNumber={whatsappNumber}
        onClose={() => setSelected(null)}
      />
    </Section>
  );
}
