import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import {
  EditorialCarousel,
  type EditorialCarouselItem,
} from "@/components/organisms/EditorialCarousel";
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
 * Carrusel manual de capacidades en portada, delegando la vista previa
 * al organismo reutilizable `EditorialCarousel`.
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

  if (services.length === 0) return null;

  const items: EditorialCarouselItem[] = services.map((service) => ({
    id: service.slug,
    eyebrow: service.eyebrow,
    title: service.title,
    description: service.summary,
    image: service.coverImage,
    accent: service.division === "coingenya-serv" ? "bronze" : "default",
  }));

  return (
    <Section id={id} tone={tone} className="overflow-x-clip">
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
          className="mb-10 lg:mb-12"
        />

        <EditorialCarousel items={items} ariaLabel={eyebrow} tone={tone} />
      </Container>
    </Section>
  );
}
