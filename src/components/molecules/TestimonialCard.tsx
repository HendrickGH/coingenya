import { cx } from "@/lib/cx";
import { Text } from "@/components/atoms/Text";
import type { TestimonialItem } from "@/types/content";

interface TestimonialCardProps {
  testimonial: TestimonialItem;
  className?: string;
}

/**
 * Tarjeta editorial de testimonio con bandera explícita cuando espera validación.
 */
export function TestimonialCard({
  testimonial,
  className,
}: TestimonialCardProps) {
  return (
    <article
      className={cx(
        "flex h-full flex-col justify-between bg-bone p-7 sm:p-8 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1",
        className,
      )}
    >
      <div className="space-y-4">
        {testimonial.isPlaceholder ? (
          <span className="inline-block bg-canvas px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-navy">
            Pendiente de validación cliente
          </span>
        ) : null}

        <Text as="blockquote" variant="lg" className="text-ink">
          “{testimonial.quote}”
        </Text>
      </div>

      <footer className="mt-8 space-y-1">
        <p className="font-display text-sm font-semibold text-ink">
          {testimonial.author}
        </p>
        <p className="text-xs text-ink-muted">
          {testimonial.role} · {testimonial.company}
        </p>
        {testimonial.projectRef ? (
          <Text variant="label" className="pt-1 text-brand-navy">
            {testimonial.projectRef}
          </Text>
        ) : null}
      </footer>
    </article>
  );
}
