import { Container } from "@/components/atoms/Container";
import { Section, type SectionTone } from "@/components/atoms/Section";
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
 * Banda de testimonios de clientes con soporte para registros pendientes de validación.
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

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <TestimonialCard key={item.slug} testimonial={item} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
