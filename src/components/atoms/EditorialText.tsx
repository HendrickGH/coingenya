import { cx } from "@/lib/cx";
import { parseEditorialSegments } from "@/lib/typography/editorial-spans";

export interface EditorialTextProps {
  text: string;
  tone?: "light" | "dark";
  className?: string;
  emphasisClassName?: string;
  nowrapLines?: boolean;
}

/**
 * Renderiza texto plano con palabras clave `*...*` en tipografía editorial
 * itálica (`Newsreader`), conservando saltos de línea explícitos (`\n`) y
 * alineación exacta sobre la línea base tipográfica.
 */
export function EditorialText({
  text,
  tone = "light",
  className,
  emphasisClassName,
  nowrapLines = false,
}: EditorialTextProps) {
  const lines = text.split(/\r?\n/);

  return (
    <span className={className}>
      {lines.map((line, lineIdx) => {
        const segments = parseEditorialSegments(line);
        const content = segments.map((segment, idx) =>
          segment.emphasis ? (
            <em
              key={`${segment.text}-${idx}`}
              className={cx(
                "font-editorial italic font-normal text-[1.05em] leading-[inherit] tracking-[-0.01em] align-baseline",
                tone === "dark" ? "text-brand-champagne" : "text-brand-bronze",
                emphasisClassName,
              )}
            >
              {segment.text}
            </em>
          ) : (
            <span key={`${segment.text}-${idx}`}>{segment.text}</span>
          ),
        );

        if (lines.length === 1) {
          return <span key={lineIdx}>{content}</span>;
        }

        return (
          <span
            key={lineIdx}
            className={cx("block", nowrapLines && "whitespace-nowrap")}
          >
            {content}
          </span>
        );
      })}
    </span>
  );
}
