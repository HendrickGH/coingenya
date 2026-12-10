import { Container } from "@/components/atoms/Container";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { TestimonialCard } from "@/components/molecules/TestimonialCard";
import type { TestimonialItem } from "@/types/content";

interface TestimonialsBandProps {
  eyebrow: string;
  heading: string;
  body: string;
  testimonials: TestimonialItem[];
  tone?: SectionTone;
}

/**
 * Banda de testimonios de clientes con cascada Stagger y soporte para registros pendientes.
 */
export function TestimonialsBand({
  eyebrow,
  heading,
  body,
  testimonials,
  tone = "canvas",
}: TestimonialsBandProps) {
  if (testimonials.length === 0) return null;

  return (
    <Section id="testimonios" tone={tone}>
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          body={body}
          className="mb-12"
        />

        <StaggerGroup
          stagger={0.09}
          className="grid grid-cols-1 gap-6 md:grid-cols-3"
        >
          {testimonials.map((item) => (
            <StaggerItem key={item.slug} className="h-full">
              <TestimonialCard testimonial={item} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Container>
    </Section>
  );
}
