"use client";

import { useState } from "react";
import { cx } from "@/lib/cx";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Photo } from "@/components/atoms/Photo";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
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
 * Adapta su grilla automáticamente (split 12 cols para 1 ítem, 3 cols para 3 ítems,
 * 2 cols para pares) evitando huecos huérfanos en la composición.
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

  const renderGrid = () => {
    if (services.length === 1) {
      const featured = services[0];
      const surfaceClass = isDark ? "bg-surface-elevated" : "bg-canvas";
      return (
        <article className={cx("group", surfaceClass)}>
          <button
            type="button"
            onClick={() => setSelected(featured)}
            className="grid w-full grid-cols-1 items-center text-left lg:grid-cols-12 cursor-pointer"
          >
            <div className="lg:col-span-6">
              <Photo
                src={featured.coverImage.src}
                alt={featured.coverImage.alt}
                aspect="16/10"
                sizes="(max-width: 1024px) 100vw, 50vw"
                zoomOnHover
                surface={isDark ? "ink" : "bone"}
              />
            </div>

            <div className="space-y-4 p-6 sm:p-10 lg:col-span-6">
              <Text
                variant="label"
                className={isDark ? "text-brand-sand" : "text-brand-navy"}
              >
                {featured.eyebrow}
              </Text>
              <Heading
                as="h3"
                size="lg"
                className={isDark ? "text-canvas" : "text-ink"}
              >
                {featured.title}
              </Heading>
              <Text
                variant="base"
                className={isDark ? "text-canvas/80" : "text-ink-muted"}
              >
                {featured.details}
              </Text>
              <span
                className={cx(
                  "inline-flex min-h-[44px] items-center gap-2 pt-2 font-display text-xs uppercase tracking-[0.12em] font-semibold",
                  isDark ? "text-canvas" : "text-brand-navy",
                )}
              >
                <span>Ver alcances y entregables</span>
                <Icon
                  name="arrow-right"
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                />
              </span>
            </div>
          </button>
        </article>
      );
    }

    const colsClass =
      services.length === 3
        ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-1 md:grid-cols-2";

    return (
      <div className={cx("grid gap-6", colsClass)}>
        {services.map((service) => (
          <ServiceCard
            key={service.slug}
            service={service}
            tone={isDark ? "dark" : "light"}
            onSelect={setSelected}
          />
        ))}
      </div>
    );
  };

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

        {renderGrid()}
      </Container>

      <ServiceScopeModal
        service={selected}
        whatsappNumber={whatsappNumber}
        onClose={() => setSelected(null)}
      />
    </Section>
  );
}
