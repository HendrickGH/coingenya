import type { Metadata } from "next";
import { AboutTemplate } from "@/components/templates/AboutTemplate";
import {
  getAboutContent,
  getAlliances,
  getHomeContent,
  getMethodologySteps,
  getSiteConfig,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Nosotros y Alianzas Estratégicas",
  description:
    "Más de 18 años integrando metodologías PMI, LEAN Construction, BIM y preconstrucción financiera junto a clientes corporativos, residenciales y desarrolladores.",
  alternates: {
    canonical: "/nosotros",
  },
};

export default function NosotrosPage() {
  const site = getSiteConfig();
  const about = getAboutContent();
  const home = getHomeContent();
  const alliances = getAlliances();
  const methodology = getMethodologySteps();

  return (
    <AboutTemplate
      site={site}
      about={about}
      metrics={home.metrics}
      alliances={alliances}
      methodology={methodology}
      methodologyHeading={home.sectionsCopy}
    />
  );
}
