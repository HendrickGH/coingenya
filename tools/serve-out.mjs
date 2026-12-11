#!/usr/bin/env node
/**
 * Servidor estático local para previsualizar el bundle `out/` (output: 'export').
 * Soporta rutas limpias (`/proyectos` -> `proyectos.html`) y `/admin/` -> `admin/index.html`.
 */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const outDir = join(root, "out");
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 3000);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".yml": "text/yaml; charset=utf-8",
  ".yaml": "text/yaml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

function isFile(filePath) {
  return existsSync(filePath) && statSync(filePath).isFile();
}

function resolveFile(rawPathname) {
  let pathname;
  try {
    pathname = decodeURIComponent(rawPathname);
  } catch {
    return { status: 400 };
  }

  const trimmed = pathname.replace(/^\/+/, "");
  const basePath = resolve(outDir, trimmed);

  if (basePath !== outDir && !basePath.startsWith(outDir + sep)) {
    return { status: 403 };
  }

  const candidates = [];
  if (pathname === "/" || pathname === "") {
    candidates.push(join(outDir, "index.html"));
  } else {
    candidates.push(basePath);
    candidates.push(join(basePath, "index.html"));
    if (!extname(basePath)) {
      candidates.push(`${basePath}.html`);
    }
  }

  for (const candidate of candidates) {
    if (isFile(candidate)) {
      return { status: 200, filePath: candidate };
    }
  }

  const notFoundPage = join(outDir, "404.html");
  if (isFile(notFoundPage)) {
    return { status: 404, filePath: notFoundPage };
  }

  return { status: 404 };
}

if (!existsSync(outDir)) {
  console.error("serve-out: no existe out/. Ejecuta `pnpm build` primero.");
  process.exit(1);
}

const server = createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
    return;
  }

  const reqUrl = new URL(req.url || "/", `http://${host}:${port}`);
  const match = resolveFile(reqUrl.pathname);

  if (!match.filePath) {
    res.writeHead(match.status, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(match.status === 400 ? "Bad Request" : "Not Found");
    return;
  }

  const ext = extname(match.filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";

  res.writeHead(match.status, { "Content-Type": contentType });
  if (req.method === "HEAD") {
    res.end();
    return;
  }

  res.end(readFileSync(match.filePath));
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

server.listen(port, host, () => {
  console.log(`Listening on http://${host}:${port}`);
});
