import type { Metadata } from "next";
import { LandingTemplate } from "@/components/templates/LandingTemplate";
import {
  getAlliances,
  getAllServices,
  getContactContent,
  getFeaturedProjects,
  getHomeContent,
  getSiteConfig,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "COINGENYA | Arquitectura, Construcción e Instalaciones en México",
  description:
    "Diseñamos para construir, presupuestamos para decidir, gestionamos para cumplir. Diseño arquitectónico, presupuestos reales, obra llave en mano e instalaciones en México.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const site = getSiteConfig();
  const home = getHomeContent();
  const services = getAllServices().filter((s) => s.featured);
  const projects = getFeaturedProjects();
  const alliances = getAlliances();
  const contact = getContactContent();

  return (
    <LandingTemplate
      site={site}
      home={home}
      services={services}
      projects={projects}
      alliances={alliances}
      contact={contact}
    />
  );
}
