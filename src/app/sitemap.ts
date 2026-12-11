import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://coingenya.pages.dev";

function getLatestContentMtime(dir: string): number {
  if (!existsSync(dir)) return 0;

  let latest = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      latest = Math.max(latest, getLatestContentMtime(fullPath));
    } else if (entry.name.endsWith(".json")) {
      latest = Math.max(latest, statSync(fullPath).mtimeMs);
    }
  }
  return latest;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/nosotros",
    "/servicios",
    "/proyectos",
    "/enfoque-tecnico",
    "/contacto",
  ];

  const latestMtime = getLatestContentMtime(join(process.cwd(), "content"));
  const lastModified =
    latestMtime > 0 ? new Date(latestMtime) : new Date("2026-12-10");

  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified,
    changeFrequency: "monthly",
    priority: route === "" ? 1.0 : 0.8,
  }));
}
