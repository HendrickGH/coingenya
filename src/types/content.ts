export type ProjectCategory =
  | "corporativo"
  | "comercial"
  | "residencial"
  | "ingenieria";

export interface MediaAsset {
  src: string;
  alt: string;
  stage?: string;
}

export interface TechnicalSpec {
  label: string;
  value: string;
}

export interface ProjectItem {
  slug: string;
  title: string;
  category: ProjectCategory;
  categoryLabel: string;
  sector: string;
  location: string;
  year: string;
  areaM2?: string;
  featured: boolean;
  order: number;
  coverImage: MediaAsset;
  wideCoverImage?: MediaAsset;
  summary: string;
  descriptiveMemory: string;
  challenge?: string;
  solution?: string;
  outcome?: string;
  technicalSpecs: TechnicalSpec[];
  gallery: MediaAsset[];
}

export type ServiceDivision = "especialidad" | "coingenya-serv";

export interface ServiceItem {
  slug: string;
  division: ServiceDivision;
  eyebrow: string;
  title: string;
  summary: string;
  details: string;
  coverImage: MediaAsset;
  deliverables: string[];
  featured: boolean;
  order: number;
}

export interface MethodologyStep {
  stepNumber: string;
  eyebrow: string;
  title: string;
  description: string;
  deliverables: string[];
  image: MediaAsset;
  order: number;
}

export interface AllianceItemData {
  slug: string;
  name: string;
  sector: string;
  scope: string;
  image?: MediaAsset;
  order: number;
}

export interface TestimonialItem {
  slug: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  projectRef?: string;
  isPlaceholder: boolean;
  order: number;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface DirectorContact {
  name: string;
  role: string;
  phone: string;
  email: string;
}

export interface SiteConfig {
  brandName: string;
  tagline: string;
  valueStatement: string;
  logoLightGround: string;
  logoDarkGround: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  coverage: string;
  instagramHandle: string;
  tiktokHandle: string;
  copyright: string;
  navigation: NavLinkItem[];
  directors: DirectorContact[];
  sectors: string[];
}

export interface HeroSlide extends MediaAsset {
  captionLabel?: string;
}

export interface MetricItem {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  detail: string;
  isYear?: boolean;
  isPlaceholder: boolean;
}

export interface HomeSectionsCopy {
  servicesEyebrow: string;
  servicesHeading: string;
  servicesBody: string;
  projectsEyebrow: string;
  projectsHeading: string;
  projectsBody: string;
  methodologyEyebrow: string;
  methodologyHeading: string;
  methodologyBody: string;
  alliancesEyebrow: string;
  alliancesHeading: string;
  alliancesBody: string;
  testimonialsEyebrow: string;
  testimonialsHeading: string;
  testimonialsBody: string;
  contactEyebrow: string;
  contactHeading: string;
  contactBody: string;
}

export interface HomePageContent {
  hero: {
    eyebrow?: string;
    headline: string;
    subheadline?: string;
    primaryCtaLabel?: string;
    primaryCtaHref?: string;
    secondaryCtaLabel?: string;
    secondaryCtaHref?: string;
    proofLine?: string;
    slides: HeroSlide[];
  };
  aboutSummary: {
    eyebrow: string;
    heading: string;
    lead: string;
    supporting: string;
    ctaLabel: string;
    ctaHref: string;
    leftImage: MediaAsset;
    rightImage: MediaAsset;
  };
  metrics: {
    eyebrow: string;
    heading: string;
    items: MetricItem[];
  };
  sectionsCopy: HomeSectionsCopy;
}

export interface PageHeroData {
  eyebrow: string;
  heading: string;
  subheadline: string;
  image: MediaAsset;
}

export interface AboutPageContent {
  hero: PageHeroData;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  pillars: {
    title: string;
    description: string;
  }[];
}

export interface TechnicalDiscipline {
  tag: string;
  title: string;
  description: string;
  metrics: string[];
  image: MediaAsset;
}

export interface TechnicalPageContent {
  hero: PageHeroData;
  introEyebrow: string;
  introHeading: string;
  introBody: string;
  disciplines: TechnicalDiscipline[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ContactPageContent {
  hero: PageHeroData;
  formEyebrow: string;
  formHeading: string;
  formDescription: string;
  estimatorNotice: string;
  clientSegments: string[];
  serviceOptions: string[];
  timelineOptions: string[];
  faqEyebrow?: string;
  faqHeading?: string;
  faqItems?: FaqItem[];
}

export interface ServicesPageContent {
  hero: Omit<PageHeroData, "image"> & { image?: MediaAsset };
  specialtiesEyebrow: string;
  specialtiesHeading: string;
  specialtiesBody: string;
  servEyebrow: string;
  servHeading: string;
  servBody: string;
}

export interface ProjectsPageContent {
  hero: Omit<PageHeroData, "image"> & { image?: MediaAsset };
  catalogEyebrow: string;
  catalogHeading: string;
  catalogBody: string;
}
