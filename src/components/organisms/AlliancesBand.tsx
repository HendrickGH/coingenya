import { Container } from "@/components/atoms/Container";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import {
  EditorialCarousel,
  type EditorialCarouselItem,
} from "@/components/organisms/EditorialCarousel";
import type { AllianceItemData } from "@/types/content";

interface AlliancesBandProps {
  id?: string;
  eyebrow: string;
  heading: string;
  body: string;
  alliances: AllianceItemData[];
  sectors?: string[];
  tone?: SectionTone;
}

/**
 * Banda de clientes y alianzas estratégicas reutilizando `EditorialCarousel`
 * para mostrar obras de clientes.
 */
export function AlliancesBand({
  id = "alianzas",
  eyebrow,
  heading,
  body,
  alliances,
  tone = "ink",
}: AlliancesBandProps) {
  const isDark = tone === "ink";

  const items: EditorialCarouselItem[] = alliances.map((alliance) => ({
    id: alliance.slug,
    eyebrow: alliance.sector,
    title: alliance.name,
    description: alliance.scope,
    image: alliance.image,
  }));

  return (
    <Section id={id} tone={tone} className="overflow-x-clip">
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          body={body}
          tone={isDark ? "dark" : "light"}
          className="mb-10 lg:mb-12"
        />

        <EditorialCarousel items={items} ariaLabel={eyebrow} tone={tone} />
      </Container>
    </Section>
  );
}
