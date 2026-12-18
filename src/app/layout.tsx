import type { Metadata } from "next";
import { Inter, Newsreader, Space_Grotesk } from "next/font/google";
import { SiteChrome } from "@/components/templates/SiteChrome";
import { getContactContent, getSiteConfig } from "@/lib/content";
import { stripEditorialMarkup } from "@/lib/typography/editorial-spans";
import { normalizeHandle } from "@/lib/whatsapp";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://coingenya.pages.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "COINGENYA | Construcción, Ingeniería MEP y Arquitectura",
    template: "%s | COINGENYA",
  },
  description:
    "Diseñamos para construir, presupuestamos para decidir, gestionamos para cumplir. Más de 18 años en arquitectura, preconstrucción BIM e ingeniería MEP en México.",
  icons: {
    icon: "/brand/icon.png",
    apple: "/brand/icon.png",
  },
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "COINGENYA",
    title: "COINGENYA — Construcción, Ingeniería y Arquitectura",
    description:
      "Proyectos residenciales de alta gama, adecuaciones corporativas, coordinación BIM e ingeniería MEP con control físico-financiero.",
    images: [
      {
        url: "/brand/og-cover.jpg",
        width: 1200,
        height: 630,
        alt: "COINGENYA — Construcción, Ingeniería y Arquitectura",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "COINGENYA — Construcción, Ingeniería y Arquitectura",
    description:
      "Proyectos residenciales de alta gama, adecuaciones corporativas, coordinación BIM e ingeniería MEP con control físico-financiero.",
    images: ["/brand/og-cover.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const site = getSiteConfig();
  const contact = getContactContent();
  const instagramSlug = normalizeHandle(site.instagramHandle);
  const tiktokSlug = normalizeHandle(site.tiktokHandle);
  const sameAs = [
    instagramSlug ? `https://www.instagram.com/${instagramSlug}/` : null,
    tiktokSlug ? `https://www.tiktok.com/@${tiktokSlug}` : null,
  ].filter((item): item is string => Boolean(item));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.brandName,
    description: stripEditorialMarkup(site.valueStatement),
    url: SITE_URL,
    areaServed: "MX",
    telephone: site.directors[0]?.phone.split("·")[0]?.trim(),
    email: site.directors[0]?.email,
    sameAs,
  };

  return (
    <html
      lang="es"
      className={`${inter.variable} ${spaceGrotesk.variable} ${newsreader.variable}`}
    >
      <body className="min-h-screen bg-canvas text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-brand-navy focus:px-4 focus:py-3 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-[0.12em] focus:text-white"
        >
          Saltar al contenido principal
        </a>

        <SiteChrome site={site} estimatorNotice={contact.estimatorNotice}>
          {children}
        </SiteChrome>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
