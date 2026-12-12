import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type {
  AboutPageContent,
  AllianceItemData,
  ContactPageContent,
  HomePageContent,
  MethodologyStep,
  ProjectItem,
  ProjectsPageContent,
  ServiceItem,
  ServicesPageContent,
  SiteConfig,
  TechnicalPageContent,
  TestimonialItem,
} from "@/types/content";

const CONTENT_ROOT = join(process.cwd(), "content");

const mediaAssetSchema = z.object({
  src: z.string().trim().min(1),
  alt: z
    .string()
    .optional()
    .transform((v) => v?.trim() || "Fotografía de obra Coingenya"),
  stage: z.string().optional(),
});

/**
 * Descarta objetos opcionales parcialmente vacíos generados al editar en CMS
 * (por ejemplo `{ src: "", alt: "" }`) en lugar de abortar el build estático.
 */
const optionalMediaAssetSchema = z.preprocess((val) => {
  if (!val || typeof val !== "object") return undefined;
  const obj = val as Record<string, unknown>;
  if (typeof obj.src !== "string" || obj.src.trim() === "") return undefined;
  return obj;
}, mediaAssetSchema.optional());

const pageHeroSchema = z.object({
  eyebrow: z.string(),
  heading: z.string(),
  subheadline: z.string(),
  image: mediaAssetSchema,
});

const optionalImageHeroSchema = z.object({
  eyebrow: z.string(),
  heading: z.string(),
  subheadline: z.string(),
  image: optionalMediaAssetSchema,
});

const projectSchema = z.object({
  slug: z.string().trim().default(""),
  title: z.string().min(1),
  category: z.enum(["corporativo", "comercial", "residencial", "ingenieria"]),
  categoryLabel: z.string(),
  sector: z.string(),
  location: z.string(),
  year: z.string(),
  areaM2: z.string().optional(),
  featured: z.boolean().default(true),
  order: z.number().default(10),
  coverImage: mediaAssetSchema,
  wideCoverImage: optionalMediaAssetSchema,
  summary: z.string(),
  descriptiveMemory: z.string(),
  challenge: z.string().optional(),
  solution: z.string().optional(),
  outcome: z.string().optional(),
  technicalSpecs: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
      }),
    )
    .default([]),
  gallery: z.array(mediaAssetSchema).default([]),
});

const serviceSchema = z.object({
  slug: z.string().trim().default(""),
  division: z.enum(["especialidad", "coingenya-serv"]),
  eyebrow: z.string(),
  title: z.string().min(1),
  summary: z.string(),
  details: z.string(),
  coverImage: mediaAssetSchema,
  deliverables: z.array(z.string()).default([]),
  featured: z.boolean().default(true),
  order: z.number().default(10),
});

const methodologySchema = z.object({
  stepNumber: z.string(),
  eyebrow: z.string(),
  title: z.string(),
  description: z.string(),
  deliverables: z.array(z.string()).default([]),
  image: mediaAssetSchema,
  order: z.number().default(1),
});

const allianceSchema = z.object({
  name: z.string(),
  sector: z.string(),
  scope: z.string(),
  image: mediaAssetSchema.optional(),
  order: z.number().default(1),
});

const testimonialSchema = z.object({
  quote: z.string(),
  author: z.string(),
  role: z.string(),
  company: z.string(),
  projectRef: z.string().optional(),
  isPlaceholder: z.boolean().default(false),
  order: z.number().default(1),
});

const siteSchema = z.object({
  brandName: z.string(),
  tagline: z.string(),
  valueStatement: z.string(),
  logoLightGround: z.string(),
  logoDarkGround: z.string(),
  whatsappNumber: z.string(),
  whatsappDefaultMessage: z.string(),
  coverage: z.string(),
  instagramHandle: z.string(),
  tiktokHandle: z.string(),
  copyright: z.string(),
  navigation: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
  directors: z
    .array(
      z.object({
        name: z.string(),
        role: z.string(),
        phone: z.string(),
        email: z.string(),
      }),
    )
    .default([]),
  sectors: z.array(z.string()).default([]),
});

const homeSchema = z.object({
  hero: z.object({
    eyebrow: z.string().optional(),
    headline: z.string(),
    subheadline: z.string().optional(),
    primaryCtaLabel: z.string().optional(),
    primaryCtaHref: z.string().optional(),
    secondaryCtaLabel: z.string().optional(),
    secondaryCtaHref: z.string().optional(),
    proofLine: z.string().optional(),
    slides: z
      .array(
        mediaAssetSchema.extend({
          captionLabel: z.string().optional(),
        }),
      )
      .default([]),
  }),
  aboutSummary: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    lead: z.string(),
    supporting: z.string(),
    ctaLabel: z.string(),
    ctaHref: z.string(),
    leftImage: mediaAssetSchema,
    rightImage: mediaAssetSchema,
  }),
  metrics: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    items: z
      .array(
        z.object({
          value: z.number(),
          prefix: z.string().optional(),
          suffix: z.string().optional(),
          label: z.string(),
          detail: z.string(),
          isYear: z.boolean().default(false),
          isPlaceholder: z.boolean().default(false),
        }),
      )
      .default([]),
  }),
  sectionsCopy: z.object({
    servicesEyebrow: z.string(),
    servicesHeading: z.string(),
    servicesBody: z.string(),
    projectsEyebrow: z.string(),
    projectsHeading: z.string(),
    projectsBody: z.string(),
    methodologyEyebrow: z.string(),
    methodologyHeading: z.string(),
    methodologyBody: z.string(),
    alliancesEyebrow: z.string(),
    alliancesHeading: z.string(),
    alliancesBody: z.string(),
    testimonialsEyebrow: z.string(),
    testimonialsHeading: z.string(),
    testimonialsBody: z.string(),
    contactEyebrow: z.string(),
    contactHeading: z.string(),
    contactBody: z.string(),
  }),
});

const aboutSchema = z.object({
  hero: pageHeroSchema,
  missionTitle: z.string(),
  missionText: z.string(),
  visionTitle: z.string(),
  visionText: z.string(),
  pillars: z
    .array(
      z.object({
        title: z.string(),
        description: z.string(),
      }),
    )
    .default([]),
});

const technicalSchema = z.object({
  hero: pageHeroSchema,
  introEyebrow: z.string(),
  introHeading: z.string(),
  introBody: z.string(),
  disciplines: z
    .array(
      z.object({
        tag: z.string(),
        title: z.string(),
        description: z.string(),
        metrics: z.array(z.string()).default([]),
        image: mediaAssetSchema,
      }),
    )
    .default([]),
});

const contactSchema = z.object({
  hero: pageHeroSchema,
  formEyebrow: z.string(),
  formHeading: z.string(),
  formDescription: z.string(),
  estimatorNotice: z.string(),
  clientSegments: z.array(z.string()).default([]),
  serviceOptions: z.array(z.string()).default([]),
  timelineOptions: z.array(z.string()).default([]),
  faqEyebrow: z.string().optional(),
  faqHeading: z.string().optional(),
  faqItems: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
      }),
    )
    .default([]),
});

const servicesPageSchema = z.object({
  hero: optionalImageHeroSchema,
  specialtiesEyebrow: z.string(),
  specialtiesHeading: z.string(),
  specialtiesBody: z.string(),
  servEyebrow: z.string(),
  servHeading: z.string(),
  servBody: z.string(),
});

const projectsPageSchema = z.object({
  hero: optionalImageHeroSchema,
  catalogEyebrow: z.string(),
  catalogHeading: z.string(),
  catalogBody: z.string(),
});

function readJsonFile<T>(relPath: string, schema: z.ZodType<T>): T {
  const fullPath = join(CONTENT_ROOT, relPath);
  const raw = JSON.parse(readFileSync(fullPath, "utf8")) as unknown;
  return schema.parse(raw);
}

function readJsonCollection<T>(
  folder: string,
  schema: z.ZodType<T>,
): Array<T & { fileSlug: string }> {
  const dir = join(CONTENT_ROOT, folder);
  if (!existsSync(dir)) return [];

  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((file) => {
      const parsed = readJsonFile(join(folder, file), schema);
      return {
        ...parsed,
        fileSlug: file.replace(/\.json$/, ""),
      };
    });
}

function ensureUniqueSlugs<T extends { slug: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.map((item, idx) => {
    const base = item.slug || `item-${idx + 1}`;
    let candidate = base;
    let n = 2;
    while (seen.has(candidate)) {
      candidate = `${base}-${n}`;
      n += 1;
    }
    seen.add(candidate);
    return candidate === item.slug ? item : { ...item, slug: candidate };
  });
}

export function getSiteConfig(): SiteConfig {
  return readJsonFile("pages/site.json", siteSchema);
}

export function getHomeContent(): HomePageContent {
  return readJsonFile("pages/home.json", homeSchema);
}

export function getAboutContent(): AboutPageContent {
  return readJsonFile("pages/about.json", aboutSchema);
}

export function getTechnicalContent(): TechnicalPageContent {
  return readJsonFile("pages/technical.json", technicalSchema);
}

export function getContactContent(): ContactPageContent {
  return readJsonFile("pages/contact.json", contactSchema);
}

export function getServicesPageContent(): ServicesPageContent {
  return readJsonFile("pages/services.json", servicesPageSchema);
}

export function getProjectsPageContent(): ProjectsPageContent {
  return readJsonFile("pages/projects.json", projectsPageSchema);
}

export function getAllProjects(): ProjectItem[] {
  const sorted = readJsonCollection("projects", projectSchema)
    .map(({ fileSlug, ...item }) => ({
      ...item,
      slug: item.slug || fileSlug,
    }))
    .sort((a, b) => a.order - b.order);
  return ensureUniqueSlugs(sorted);
}

export function getFeaturedProjects(): ProjectItem[] {
  return getAllProjects().filter((p) => p.featured);
}

export function getAllServices(): ServiceItem[] {
  const sorted = readJsonCollection("services", serviceSchema)
    .map(({ fileSlug, ...item }) => ({
      ...item,
      slug: item.slug || fileSlug,
    }))
    .sort((a, b) => a.order - b.order);
  return ensureUniqueSlugs(sorted);
}

export function getMethodologySteps(): MethodologyStep[] {
  return readJsonCollection("methodology", methodologySchema)
    .map((item) => ({
      stepNumber: item.stepNumber,
      eyebrow: item.eyebrow,
      title: item.title,
      description: item.description,
      deliverables: item.deliverables,
      image: item.image,
      order: item.order,
    }))
    .sort((a, b) => a.order - b.order);
}

export function getAlliances(): AllianceItemData[] {
  return readJsonCollection("alliances", allianceSchema)
    .map(({ fileSlug, ...item }) => ({
      ...item,
      slug: fileSlug,
    }))
    .sort((a, b) => a.order - b.order);
}

export function getTestimonials(): TestimonialItem[] {
  return readJsonCollection("testimonials", testimonialSchema)
    .map(({ fileSlug, ...item }) => ({
      ...item,
      slug: fileSlug,
    }))
    .sort((a, b) => a.order - b.order);
}
