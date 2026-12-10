import type { Metadata } from "next";
import { ContactTemplate } from "@/components/templates/ContactTemplate";
import {
  getAlliances,
  getContactContent,
  getHomeContent,
  getSiteConfig,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Contacto y Evaluación de Proyecto",
  description:
    "Agenda una revisión técnica con los socios directores de Coingenya en CDMX, Zona Metropolitana y toda la República Mexicana.",
  alternates: {
    canonical: "/contacto",
  },
};

export default function ContactoPage() {
  const site = getSiteConfig();
  const contact = getContactContent();
  const alliances = getAlliances();
  const home = getHomeContent();

  return (
    <ContactTemplate
      site={site}
      contact={contact}
      alliances={alliances}
      sectionsCopy={home.sectionsCopy}
    />
  );
}
