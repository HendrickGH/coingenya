import type { Metadata } from "next";
import { LandingTemplate } from "@/components/templates/LandingTemplate";
import {
  getAlliances,
  getAllServices,
  getContactContent,
  getFeaturedProjects,
  getHomeContent,
  getMethodologySteps,
  getSiteConfig,
  getTestimonials,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "COINGENYA | Construcción, Ingeniería MEP y Arquitectura en México",
  description:
    "Diseñamos para construir, presupuestamos para decidir, gestionamos para cumplir. Preconstrucción BIM, diseño arquitectónico, obra llave en mano y mantenimiento MEP.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const site = getSiteConfig();
  const home = getHomeContent();
  const services = getAllServices().filter((s) => s.featured);
  const projects = getFeaturedProjects();
  const methodology = getMethodologySteps();
  const alliances = getAlliances();
  const testimonials = getTestimonials();
  const contact = getContactContent();

  return (
    <LandingTemplate
      site={site}
      home={home}
      services={services}
      projects={projects}
      methodology={methodology}
      alliances={alliances}
      testimonials={testimonials}
      contact={contact}
    />
  );
}
