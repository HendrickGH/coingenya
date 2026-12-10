import type { ImageLoaderProps } from "next/image";
import table from "./variants.generated.json";

/**
 * Loader personalizado para `next/image` en exportación estática (`output: 'export'`).
 *
 * - Las fotografías del catálogo optimizadas en `/images/catalog/...` se resuelven
 *   contra `variants.generated.json` (generado por `tools/sync-images.mjs`) eligiendo
 *   el variante AVIF más angosto que cubra `width`.
 * - Las rutas nuevas subidas desde Sveltia CMS en `/images/uploads/...` o logos en
 *   `/brand/...` retornan `src` intacto como fallback seguro.
 */
const variants = table as unknown as Record<string, [number, string][]>;

const CATALOG_PREFIX = "/images/catalog/";

export default function coingenyaImageLoader({
  src,
  width,
}: ImageLoaderProps): string {
  if (!src.startsWith(CATALOG_PREFIX)) {
    return src;
  }

  const rel = src.slice(CATALOG_PREFIX.length);
  const slash = rel.lastIndexOf("/");
  const dir = slash === -1 ? "" : rel.slice(0, slash);
  const file = slash === -1 ? rel : rel.slice(slash + 1);
  const base = file.replace(/\.(avif|jpe?g|png|webp)$/i, "");
  const key = dir ? `${dir}/${base}` : base;

  const entries = variants[key];
  if (!entries?.length) return src;

  const [match] = entries.filter(([available]) => available >= width);
  const [, chosenFile] = match ?? entries[entries.length - 1];

  return `${CATALOG_PREFIX}${dir ? `${dir}/` : ""}${chosenFile}`;
}
