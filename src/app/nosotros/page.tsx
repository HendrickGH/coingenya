import type { Metadata } from "next";
import { AboutTemplate } from "@/components/templates/AboutTemplate";
import {
  getAboutContent,
  getAlliances,
  getHomeContent,
  getMethodologySteps,
  getSiteConfig,
  getTestimonials,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Nosotros, Metodología y Alianzas",
  description:
    "Más de 18 años diseñando, presupuestando y construyendo proyectos residenciales, corporativos e instalaciones técnicas en México.",
  alternates: {
    canonical: "/nosotros",
  },
};

export default function NosotrosPage() {
  const site = getSiteConfig();
  const about = getAboutContent();
  const home = getHomeContent();
  const alliances = getAlliances();
  const testimonials = getTestimonials();
  const methodology = getMethodologySteps();

  return (
    <AboutTemplate
      site={site}
      about={about}
      metrics={home.metrics}
      alliances={alliances}
      testimonials={testimonials}
      methodology={methodology}
      methodologyHeading={home.sectionsCopy}
    />
  );
}
