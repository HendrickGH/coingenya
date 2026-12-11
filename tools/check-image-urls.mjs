#!/usr/bin/env node
/**
 * Verifica que todas las referencias `/images/...` y `/brand/...` emitidas en `out/`
 * existan físicamente en disco dentro de `out/` para garantizar cero 404 tras `output: 'export'`.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "out");

if (!existsSync(outDir)) {
  console.error("check-image-urls: falta la carpeta out/. Ejecuta `pnpm build` primero.");
  process.exit(1);
}

function collectFiles(dir, extList, found = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, extList, found);
    else if (extList.some((ext) => entry.name.endsWith(ext))) found.push(full);
  }
  return found;
}

const htmlFiles = collectFiles(outDir, [".html"]);
const refs = new Set();
const pattern =
  /\/(?:images|brand)\/[a-zA-Z0-9_.%/-]+\.(?:avif|jpg|jpeg|png|webp|svg|gif|jfif)/gi;

for (const file of htmlFiles) {
  const content = readFileSync(file, "utf8");
  const matches = content.match(pattern);
  if (matches) {
    for (const m of matches) refs.add(m);
  }
}

const missing = [];
for (const ref of refs) {
  let decodedRef = ref;
  try {
    decodedRef = decodeURIComponent(ref);
  } catch {
    decodedRef = ref;
  }

  const diskPath = join(outDir, decodedRef.slice(1));
  const rawDiskPath = join(outDir, ref.slice(1));
  if (!existsSync(diskPath) && !existsSync(rawDiskPath)) missing.push(ref);
}

if (missing.length > 0) {
  console.error("check-image-urls: rutas rotas encontradas en out/:");
  for (const m of missing) console.error("  -", m);
  process.exit(1);
}

console.log(`check-image-urls: ${refs.size} rutas únicas verificadas en ${htmlFiles.length} HTML sin errores.`);
