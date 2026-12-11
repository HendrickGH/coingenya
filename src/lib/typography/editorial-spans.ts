export interface EditorialSegment {
  text: string;
  emphasis: boolean;
}

const EMPHASIS_PATTERN = /(\*[^*\n]+\*)/g;

/**
 * Divide un texto en segmentos planos y palabras clave encerradas entre `*...*`
 * para aplicar acentuación tipográfica editorial sin romper metadatos ni animaciones.
 */
export function parseEditorialSegments(input: string): EditorialSegment[] {
  if (!input) return [];

  const parts = input.split(EMPHASIS_PATTERN);
  const segments: EditorialSegment[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      segments.push({
        text: part.slice(1, -1),
        emphasis: true,
      });
    } else {
      segments.push({
        text: part,
        emphasis: false,
      });
    }
  }

  return segments;
}

/**
 * Elimina marcadores editoriales `*...*` y normaliza saltos de línea para atributos
 * accesibles, JSON-LD, títulos de ventana o rótulos animados (`TextMorph`).
 */
export function stripEditorialMarkup(input: string): string {
  if (!input) return "";
  return input
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/\r?\n+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}
