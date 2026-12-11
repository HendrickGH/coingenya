import type { Metadata } from "next";
import { ServicesTemplate } from "@/components/templates/ServicesTemplate";
import {
  getAllServices,
  getContactContent,
  getServicesPageContent,
  getSiteConfig,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Servicios y División COINGENYA SERV",
  description:
    "Preconstrucción financiera BIM, proyectos ejecutivos, arquitectura y biofilia, ingeniería MEP, mantenimiento con SLAs y operación nocturna Coingenya Serv.",
  alternates: {
    canonical: "/servicios",
  },
};

export default function ServiciosPage() {
  const site = getSiteConfig();
  const page = getServicesPageContent();
  const services = getAllServices();
  const contact = getContactContent();

  return (
    <ServicesTemplate
      site={site}
      page={page}
      services={services}
      contact={contact}
    />
  );
}
