"use client";

import { useId, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Photo, type PhotoReveal } from "@/components/atoms/Photo";
import { Reveal } from "@/components/atoms/Reveal";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { Text } from "@/components/atoms/Text";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ServiceCard } from "@/components/molecules/ServiceCard";
import { ServiceScopeModal } from "@/components/organisms/ServiceScopeModal";
import { TACTILE_SPRING } from "@/lib/motion/presets";
import type { ServiceItem } from "@/types/content";

interface ServicesOverviewProps {
  id?: string;
  eyebrow: string;
  heading: string;
  body: string;
  services: ServiceItem[];
  whatsappNumber: string;
  tone?: SectionTone;
  ctaLabel?: string;
  ctaHref?: string;
}

const SERVICE_REVEALS: PhotoReveal[] = ["up", "left", "right", "up"];

/**
 * Catálogo modular de especialidades técnicas y división COINGENYA SERV
 * con Reveal alternado y Parallax en todas sus fotografías.
 */
export function ServicesOverview({
  id = "servicios",
  eyebrow,
  heading,
  body,
  services,
  whatsappNumber,
  tone = "canvas",
  ctaLabel,
  ctaHref,
}: ServicesOverviewProps) {
  const groupId = useId();
  const prefersReducedMotion = useReducedMotion();
  const [selected, setSelected] = useState<ServiceItem | null>(null);
  const isDark = tone === "ink";

  const renderGrid = () => {
    if (services.length === 1) {
      const featured = services[0];
      const surfaceClass = isDark
        ? "border border-white/10 bg-surface-elevated"
        : "border border-bone-line bg-canvas";
      return (
        <Reveal variant="pop" duration={0.62}>
          <motion.article
            whileHover={prefersReducedMotion ? undefined : { y: -2 }}
            transition={TACTILE_SPRING}
            className={cx(
              "group relative grid w-full grid-cols-1 items-center text-left transition-transform active:scale-[0.99] lg:grid-cols-12 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-navy has-[:focus-visible]:outline-offset-4",
              surfaceClass,
            )}
          >
            <motion.div
              layoutId={
                prefersReducedMotion
                  ? undefined
                  : `service-cover-${featured.slug}`
              }
              transition={TACTILE_SPRING}
              className="lg:col-span-6"
            >
              <Photo
                src={featured.coverImage.src}
                alt={featured.coverImage.alt}
                aspect="16/10"
                sizes="(max-width: 1024px) 100vw, 50vw"
                zoomOnHover
                reveal="left"
                parallax
                surface={isDark ? "ink" : "bone"}
              />
            </motion.div>

            <div className="space-y-4 p-6 sm:p-10 lg:col-span-6">
              <Text
                variant="label"
                className={isDark ? "text-brand-champagne" : "text-brand-bronze"}
              >
                {featured.eyebrow}
              </Text>
              <Heading
                as="h3"
                size="lg"
                tone={isDark ? "dark" : "light"}
                className={cx(
                  "transition-colors",
                  isDark
                    ? "text-canvas group-hover:text-brand-champagne"
                    : "text-ink group-hover:text-brand-navy",
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelected(featured)}
                  className="text-left focus:outline-none after:absolute after:inset-0 after:z-10 cursor-pointer"
                >
                  {featured.title}
                </button>
              </Heading>
              <Text
                variant="base"
                className={isDark ? "text-canvas/80" : "text-ink-muted"}
              >
                {featured.details}
              </Text>
              <span
                aria-hidden="true"
                className={cx(
                  "inline-flex min-h-[44px] items-center gap-2 pt-2 font-display text-xs uppercase tracking-[0.14em] font-semibold",
                  isDark ? "text-canvas" : "text-brand-navy",
                )}
              >
                <span>Ver alcances</span>
                <Icon
                  name="arrow-right"
                  className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5"
                />
              </span>
            </div>
          </motion.article>
        </Reveal>
      );
    }

    const colsClass =
      services.length === 3
        ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-1 md:grid-cols-2";

    return (
      <StaggerGroup stagger={0.09} className={cx("grid gap-6", colsClass)}>
        {services.map((service, idx) => (
          <StaggerItem key={service.slug} variant="blur-up" className="h-full">
            <ServiceCard
              service={service}
              tone={isDark ? "dark" : "light"}
              sharedLayout
              reveal={SERVICE_REVEALS[idx % SERVICE_REVEALS.length]}
              revealDelay={Math.min(idx * 0.08, 0.24)}
              parallax
              onSelect={setSelected}
              className="h-full"
            />
          </StaggerItem>
        ))}
      </StaggerGroup>
    );
  };

  return (
    <Section id={id} tone={tone}>
      <LayoutGroup id={`services-overview-${groupId}`}>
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
      </LayoutGroup>
    </Section>
  );
}
