import { cx } from "@/lib/cx";
import { parseEditorialSegments } from "@/lib/typography/editorial-spans";

export interface EditorialTextProps {
  text: string;
  tone?: "light" | "dark";
  className?: string;
  emphasisClassName?: string;
}

/**
 * Renderiza texto plano con palabras clave `*...*` en tipografía editorial
 * itálica (`Newsreader`) y color de acento con contraste WCAG AA según el tono.
 */
export function EditorialText({
  text,
  tone = "light",
  className,
  emphasisClassName,
}: EditorialTextProps) {
  const segments = parseEditorialSegments(text);

  return (
    <span className={className}>
      {segments.map((segment, idx) =>
        segment.emphasis ? (
          <em
            key={`${segment.text}-${idx}`}
            className={cx(
              "font-editorial italic font-normal text-[1.06em] tracking-[-0.01em]",
              tone === "dark" ? "text-brand-champagne" : "text-brand-bronze",
              emphasisClassName,
            )}
          >
            {segment.text}
          </em>
        ) : (
          <span key={`${segment.text}-${idx}`}>{segment.text}</span>
        ),
      )}
    </span>
  );
}
