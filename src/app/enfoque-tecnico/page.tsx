import type { Metadata } from "next";
import { TechnicalTemplate } from "@/components/templates/TechnicalTemplate";
import { getTechnicalContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Enfoque Técnico y Sustentabilidad",
  description:
    "Coordinación BIM en Revit, análisis de costos en Neodata, balanceo energético HVAC/MEP, biofilia aplicada y obra limpia bajo metodología PMI y LEAN.",
  alternates: {
    canonical: "/enfoque-tecnico",
  },
};

export default function EnfoqueTecnicoPage() {
  const technical = getTechnicalContent();

  return <TechnicalTemplate technical={technical} />;
}
