#!/usr/bin/env node
/**
 * Copia el bundle precompilado de `@sveltia/cms` desde `node_modules` hacia
 * `public/admin/vendor/` (gitignored) para servir Sveltia CMS sin CDN externo.
 *
 * Se ejecuta automáticamente en `predev` y `prebuild`.
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  rmSync,
  statSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "node_modules", "@sveltia", "cms", "dist");
const targetDir = join(root, "public", "admin", "vendor");
const entrySrc = join(distDir, "sveltia-cms.js");
const entryDst = join(targetDir, "sveltia-cms.js");
const chunksSrc = join(distDir, "chunks");
const chunksDst = join(targetDir, "chunks");

if (!existsSync(entrySrc)) {
  console.error(
    "sync-cms: falta node_modules/@sveltia/cms/dist/sveltia-cms.js. Ejecuta `pnpm install`.",
  );
  process.exit(1);
}

let needsSync = !existsSync(entryDst) || !existsSync(chunksDst);
if (!needsSync) {
  const srcStat = statSync(entrySrc);
  const dstStat = statSync(entryDst);
  needsSync = srcStat.size !== dstStat.size || dstStat.mtimeMs < srcStat.mtimeMs;
}

if (needsSync) {
  rmSync(targetDir, { recursive: true, force: true });
  mkdirSync(targetDir, { recursive: true });
  cpSync(entrySrc, entryDst);
  if (existsSync(chunksSrc)) {
    cpSync(chunksSrc, chunksDst, { recursive: true });
  }
  console.log("sync-cms: @sveltia/cms bundle copiado -> public/admin/vendor/");
} else {
  console.log("sync-cms: public/admin/vendor/ sin cambios.");
}
