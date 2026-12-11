"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { Tabs, type TabOption } from "@/components/molecules/Tabs";
import { ContactForm } from "@/components/organisms/ContactForm";
import { EstimatorWizard } from "@/components/organisms/EstimatorWizard";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type { DirectorContact } from "@/types/content";

type ContactHubMode = "estimator" | "direct";

interface ContactHubProps {
  eyebrow: string;
  heading: string;
  description: string;
  estimatorNotice: string;
  clientSegments: string[];
  serviceOptions: string[];
  timelineOptions: string[];
  whatsappNumber: string;
  coverage: string;
  directors?: DirectorContact[];
  tone?: SectionTone;
  compact?: boolean;
  defaultTab?: ContactHubMode;
}

const HUB_TABS: TabOption<ContactHubMode>[] = [
  { id: "estimator", label: "Cotizador Paramétrico (5 pasos)" },
  { id: "direct", label: "Solicitud Directa" },
];

/**
 * Concentrador de conversión unificado para `/` y `/contacto`.
 * Permite alternar entre el Cotizador Paramétrico y el formulario directo sin duplicar secciones.
 */
export function ContactHub({
  eyebrow,
  heading,
  description,
  estimatorNotice,
  clientSegments,
  serviceOptions,
  timelineOptions,
  whatsappNumber,
  coverage,
  directors,
  tone = "bone",
  compact = false,
  defaultTab = "estimator",
}: ContactHubProps) {
  const [mode, setMode] = useState<ContactHubMode>(defaultTab);
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Hola, me gustaría solicitar una evaluación técnica con Coingenya.",
  );

  return (
    <Section id="contacto" tone={tone} className="overflow-x-clip">
      <Container>
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-bone-line pb-5">
          <Tabs
            options={HUB_TABS}
            activeId={mode}
            onChange={setMode}
            ariaLabel="Modalidad de contacto y cotización"
          />
          <Text variant="sm" className="text-ink-muted">
            Filtro preliminar de viabilidad o atención directa de socios.
          </Text>
        </div>

        {mode === "estimator" ? (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <SectionHeading
                eyebrow={eyebrow}
                heading={heading}
                body={description}
              />

              <div className="border-l-2 border-brand-bronze bg-canvas p-5 text-sm leading-relaxed text-ink-muted">
                <strong className="font-display text-xs uppercase tracking-[0.12em] text-brand-navy">
                  Nota sobre cotización:
                </strong>{" "}
                {estimatorNotice}
              </div>

              {!compact && directors && directors.length > 0 ? (
                <div className="space-y-4 pt-2">
                  <Text variant="label" className="text-brand-navy">
                    Atención Directa de Socios
                  </Text>
                  {directors.map((dir, idx) => (
                    <div
                      key={`${dir.email}-${idx}`}
                      className="border border-bone-line bg-canvas p-5"
                    >
                      <Heading as="h3" size="sm">
                        {dir.name}
                      </Heading>
                      <p className="mt-1 font-display text-xs uppercase tracking-[0.12em] text-brand-bronze">
                        {dir.role}
                      </p>
                      <div className="mt-3 space-y-1.5 text-sm text-ink-muted">
                        <a
                          href={`tel:${dir.phone.replace(/\s+/g, "")}`}
                          className="flex min-h-[36px] items-center gap-2 transition-colors hover:text-brand-navy"
                        >
                          <Icon name="phone" className="h-3.5 w-3.5 text-brand-navy" />
                          <span className="tabular-nums">{dir.phone}</span>
                        </a>
                        <a
                          href={`mailto:${dir.email}`}
                          className="flex min-h-[36px] items-center gap-2 transition-colors hover:text-brand-navy"
                        >
                          <Icon name="mail" className="h-3.5 w-3.5 text-brand-navy" />
                          <span>{dir.email}</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3 border border-bone-line bg-canvas p-5">
                  <div className="flex items-start gap-2.5 text-sm text-ink-muted">
                    <Icon
                      name="map-pin"
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy"
                    />
                    <span>{coverage}</span>
                  </div>
                  <div className="pt-1">
                    <Button
                      href={whatsappUrl}
                      external
                      variant="secondary"
                      arrow
                    >
                      WhatsApp Directo
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <EstimatorWizard
                whatsappNumber={whatsappNumber}
                estimatorNotice={estimatorNotice}
                mode="embedded"
                onSwitchToDirect={() => setMode("direct")}
              />
            </div>
          </div>
        ) : (
          <ContactForm
            eyebrow={eyebrow}
            heading={heading}
            description={description}
            estimatorNotice={estimatorNotice}
            clientSegments={clientSegments}
            serviceOptions={serviceOptions}
            timelineOptions={timelineOptions}
            whatsappNumber={whatsappNumber}
            coverage={coverage}
            directors={directors}
            tone={tone}
            compact={compact}
            embedded
            onSwitchToEstimator={() => setMode("estimator")}
          />
        )}
      </Container>
    </Section>
  );
}
