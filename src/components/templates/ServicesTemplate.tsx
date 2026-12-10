import { ContactForm } from "@/components/organisms/ContactForm";
import { HeroSection } from "@/components/organisms/HeroSection";
import { ServicesOverview } from "@/components/organisms/ServicesOverview";
import type {
  ContactPageContent,
  ServiceItem,
  SiteConfig,
} from "@/types/content";

interface ServicesTemplateProps {
  site: SiteConfig;
  services: ServiceItem[];
  contact: ContactPageContent;
}

/**
 * Plantilla de `/servicios`: especialidades técnicas y división COINGENYA SERV.
 */
export function ServicesTemplate({
  site,
  services,
  contact,
}: ServicesTemplateProps) {
  const coreServices = services.filter((s) => s.division === "especialidad");
  const servDivision = services.filter((s) => s.division === "coingenya-serv");
  const heroImage = coreServices[0]?.coverImage ?? services[0]?.coverImage;

  return (
    <>
      <HeroSection
        variant="page"
        eyebrow="Servicios & Especialidades"
        headline="Ingeniería, arquitectura y construcción con control técnico de punta a punta."
        subheadline="Soluciones adaptadas a proyectos residenciales de alta gama, oficinas corporativas, comercios y operación multi-sitio."
        image={heroImage}
      />

      <ServicesOverview
        eyebrow="Especialidades Principales"
        heading="Preconstrucción, Diseño Ejecutivo e Ingeniería MEP"
        body="Selecciona cualquier especialidad para revisar los alcances técnicos y entregables incluidos."
        services={coreServices}
        whatsappNumber={site.whatsappNumber}
        tone="canvas"
      />

      {servDivision.length > 0 ? (
        <ServicesOverview
          eyebrow="Operación en Inmuebles Activos"
          heading="División COINGENYA SERV & Consultoría"
          body="Cuadrillas diurnas y nocturnas para liberar, adecuar o entregar edificios corporativos sin detener el negocio."
          services={servDivision}
          whatsappNumber={site.whatsappNumber}
          tone="bone"
        />
      ) : null}

      <ContactForm
        eyebrow={contact.formEyebrow}
        heading={contact.formHeading}
        description={contact.formDescription}
        estimatorNotice={contact.estimatorNotice}
        clientSegments={contact.clientSegments}
        serviceOptions={contact.serviceOptions}
        timelineOptions={contact.timelineOptions}
        whatsappNumber={site.whatsappNumber}
        coverage={site.coverage}
        tone="canvas"
        compact
      />
    </>
  );
}
