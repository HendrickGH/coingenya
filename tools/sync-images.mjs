#!/usr/bin/env node
/**
 * Sincroniza el set AVIF de `images-optimizado/` hacia `public/images/catalog/`
 * (gitignored) y genera `src/lib/image/variants.generated.json` para el custom
 * image loader de Next.js.
 *
 * Se ejecuta automáticamente en `predev` y `prebuild`.
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "images-optimizado");
const target = join(root, "public", "images", "catalog");
const tablePath = join(root, "src", "lib", "image", "variants.generated.json");

function collectAvif(dir, base = dir, found = []) {
  if (!existsSync(dir)) return found;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectAvif(full, base, found);
    else if (entry.name.endsWith(".avif")) found.push(relative(base, full));
  }
  return found;
}

mkdirSync(target, { recursive: true });
mkdirSync(dirname(tablePath), { recursive: true });

if (!existsSync(source)) {
  writeFileSync(tablePath, "{}\n");
  console.log("sync-images: sin images-optimizado/, tabla vacía generada");
  process.exit(0);
}

const files = collectAvif(source).sort();
const expected = new Set(files);
let copied = 0;
let skipped = 0;
let removed = 0;

function pruneOrphans(dir, base = dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      pruneOrphans(full, base);
      if (readdirSync(full).length === 0) {
        rmdirSync(full);
      }
    } else {
      const rel = relative(base, full);
      if (!expected.has(rel)) {
        rmSync(full);
        removed++;
      }
    }
  }
}

pruneOrphans(target);

for (const rel of files) {
  const from = join(source, rel);
  const to = join(target, rel);
  const src = statSync(from);

  let needsCopy = true;
  try {
    const dst = statSync(to);
    needsCopy = dst.size !== src.size || dst.mtimeMs < src.mtimeMs;
  } catch {
    // Archivo destino aún no existe
  }

  if (needsCopy) {
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
    copied++;
  } else {
    skipped++;
  }
}

const manifestPath = join(source, "manifest.json");
const variants = {};

if (existsSync(manifestPath)) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  for (const [key, entry] of Object.entries(manifest.images ?? {})) {
    if (Array.isArray(entry.variants)) {
      variants[key] = entry.variants;
    }
  }
}

writeFileSync(tablePath, JSON.stringify(variants, null, 2) + "\n");
console.log(
  `sync-images: ${copied} copiadas, ${skipped} sin cambios, ${removed} eliminadas -> public/images/catalog (${files.length} archivos AVIF, ${Object.keys(variants).length} entradas)`,
);
