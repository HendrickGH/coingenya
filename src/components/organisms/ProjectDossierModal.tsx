"use client";

import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Photo } from "@/components/atoms/Photo";
import { Rule } from "@/components/atoms/Rule";
import { Text } from "@/components/atoms/Text";
import { ModalShell } from "@/components/molecules/ModalShell";
import { DynamicGallery } from "@/components/organisms/DynamicGallery";
import { ImageLightbox } from "@/components/organisms/ImageLightbox";
import { ARCHITECTURAL_EASE, TACTILE_SPRING } from "@/lib/motion/presets";
import { stripEditorialMarkup } from "@/lib/typography/editorial-spans";
import type { ProjectItem } from "@/types/content";

interface ProjectDossierModalProps {
  project: ProjectItem | null;
  whatsappNumber: string;
  onClose: () => void;
}

/**
 * Modal de expediente completo de proyecto con Shared element transition
 * en la portada, reglas trazadas en vivo y galería dinámica reusable.
 */
export function ProjectDossierModal({
  project,
  whatsappNumber,
  onClose,
}: ProjectDossierModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [renderedProject, setRenderedProject] = useState<ProjectItem | null>(
    project,
  );
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  if (project && project !== renderedProject) {
    setRenderedProject(project);
    if (lightboxIdx !== null) {
      setLightboxIdx(null);
    }
  }

  const handleClose = useCallback(() => {
    setLightboxIdx(null);
    onClose();
  }, [onClose]);

  const handleExitComplete = useCallback(() => {
    if (!project) {
      setRenderedProject(null);
      setLightboxIdx(null);
    }
  }, [project]);

  const active = project ?? renderedProject;
  const isOpen = Boolean(project);

  const cleanTitle = active ? stripEditorialMarkup(active.title) : "";
  const whatsappText = active
    ? `Hola Coingenya, me interesa cotizar un proyecto similar a "${cleanTitle}".`
    : "";

  const heroMedia = active?.wideCoverImage ?? active?.coverImage;

  return (
    <>
      <ModalShell
        open={isOpen}
        onClose={handleClose}
        onExitComplete={handleExitComplete}
        dialogKey={active?.slug ?? "dossier"}
        title={cleanTitle || "Expediente de proyecto"}
        variant="fullscreen"
      >
        {active ? (
          <div className="min-h-full bg-canvas">
            {/* Barra superior fija del expediente */}
            <div className="sticky top-0 z-20 bg-ink text-canvas">
              <Container className="flex h-16 items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex min-h-[44px] items-center gap-2 font-display text-xs uppercase tracking-[0.12em] text-canvas transition-colors hover:text-brand-sand cursor-pointer"
                >
                  <Icon name="arrow-left" className="h-4 w-4" />
                  <span>Volver al portafolio</span>
                </button>

                <div className="flex items-center gap-3">
                  <Button
                    href={buildWhatsAppUrl(whatsappNumber, whatsappText)}
                    external
                    variant="inverse"
                    size="sm"
                    arrow
                    className="hidden sm:inline-flex"
                  >
                    Cotizar proyecto similar
                  </Button>
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Cerrar expediente"
                    className="inline-flex h-11 w-11 items-center justify-center bg-surface-elevated text-white transition-colors hover:bg-brand-navy cursor-pointer"
                  >
                    <Icon name="close" className="h-5 w-5" />
                  </button>
                </div>
              </Container>
            </div>

            <Container className="py-12 sm:py-16">
              {/* Fotografía hero compartida con la tarjeta de origen */}
              {heroMedia ? (
                <motion.div
                  layoutId={
                    isOpen && !prefersReducedMotion
                      ? `project-cover-${active.slug}`
                      : undefined
                  }
                  transition={TACTILE_SPRING}
                  className="mb-10 w-full"
                >
                  <Photo
                    src={heroMedia.src}
                    alt={heroMedia.alt}
                    aspect="16/9"
                    sizes="100vw"
                    priority
                    className="w-full"
                  />
                </motion.div>
              ) : null}

              {/* Cabecera del expediente */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.08, ease: ARCHITECTURAL_EASE }}
                className="grid grid-cols-1 gap-10 lg:grid-cols-12"
              >
                <div className="space-y-4 lg:col-span-8">
                  <Text variant="label" className="text-brand-bronze">
                    {active.categoryLabel} · {active.location}
                  </Text>
                  <Heading as="h2" size="page" tone="light">
                    {active.title}
                  </Heading>
                  <Text variant="lede" className="text-ink-muted">
                    {active.summary}
                  </Text>
                </div>

                {/* Ficha técnica lateral */}
                <aside className="border-t-2 border-brand-navy bg-ivory p-6 sm:p-8 lg:col-span-4">
                  <Text variant="label" className="mb-4 block text-brand-navy">
                    Ficha Técnica
                  </Text>
                  <dl className="space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-muted">Sector</dt>
                      <dd className="text-right font-medium text-ink">
                        {active.sector}
                      </dd>
                    </div>
                    <Rule animate={false} />
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-muted">Ubicación</dt>
                      <dd className="text-right font-medium text-ink">
                        {active.location}
                      </dd>
                    </div>
                    <Rule animate={false} />
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-muted">Año</dt>
                      <dd className="text-right font-medium tabular-nums text-ink">
                        {active.year}
                      </dd>
                    </div>
                    {active.areaM2 ? (
                      <>
                        <Rule animate={false} />
                        <div className="flex justify-between gap-4">
                          <dt className="text-ink-muted">Superficie</dt>
                          <dd className="text-right font-medium tabular-nums text-ink">
                            {active.areaM2}
                          </dd>
                        </div>
                      </>
                    ) : null}
                    {active.technicalSpecs.map((spec, idx) => (
                      <div key={`${spec.label}-${idx}`} className="space-y-3">
                        <Rule animate={false} />
                        <div className="flex justify-between gap-4">
                          <dt className="text-ink-muted">{spec.label}</dt>
                          <dd className="text-right font-medium text-ink">
                            {spec.value}
                          </dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                </aside>
              </motion.div>

              {/* Caso de Estudio: Reto → Solución → Resultado */}
              {active.challenge || active.solution || active.outcome ? (
                <div className="mt-12 grid grid-cols-1 gap-6 border-y border-bone-line py-8 md:grid-cols-3">
                  {active.challenge ? (
                    <div className="space-y-2 border-l-2 border-brand-bronze pl-4">
                      <Text variant="label" className="text-brand-bronze">
                        01 · Reto
                      </Text>
                      <Text variant="sm" className="leading-relaxed text-ink">
                        {active.challenge}
                      </Text>
                    </div>
                  ) : null}
                  {active.solution ? (
                    <div className="space-y-2 border-l-2 border-brand-navy pl-4">
                      <Text variant="label" className="text-brand-navy">
                        02 · Solución
                      </Text>
                      <Text variant="sm" className="leading-relaxed text-ink">
                        {active.solution}
                      </Text>
                    </div>
                  ) : null}
                  {active.outcome ? (
                    <div className="space-y-2 border-l-2 border-ink pl-4">
                      <Text variant="label" className="text-ink">
                        03 · Resultado
                      </Text>
                      <Text variant="sm" className="leading-relaxed text-ink">
                        {active.outcome}
                      </Text>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* Memoria Descriptiva */}
              <div className="mt-10 max-w-[75ch] space-y-3">
                <Text variant="label" className="text-brand-navy">
                  Memoria Descriptiva
                </Text>
                <Text variant="lg" className="text-ink">
                  {active.descriptiveMemory}
                </Text>
              </div>

              {/* Galería dinámica del expediente */}
              <div className="mt-14 space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <Text variant="label" className="text-brand-navy">
                    Registro Fotográfico y Proceso ({active.gallery.length})
                  </Text>
                  <Text variant="sm" className="text-ink-muted">
                    Haz clic en cualquier fotografía para inspeccionar en alta
                    resolución.
                  </Text>
                </div>

                <DynamicGallery
                  items={active.gallery}
                  layout="mosaic"
                  trigger="mount"
                  parallax={false}
                  onItemClick={(_media, idx) => setLightboxIdx(idx)}
                />
              </div>

              <div className="mt-14 flex flex-col items-start justify-between gap-6 bg-bone p-8 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <Heading as="h3" size="md">
                    ¿Planeas una obra con requerimientos similares?
                  </Heading>
                  <Text variant="sm" className="text-ink-muted">
                    Evaluamos alcance, preconstrucción financiera y tiempos de
                    ejecución.
                  </Text>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Button href="/contacto" variant="primary" arrow onClick={handleClose}>
                    Solicitar Evaluación
                  </Button>
                  <Button
                    href={buildWhatsAppUrl(whatsappNumber, whatsappText)}
                    external
                    variant="secondary"
                  >
                    WhatsApp Directo
                  </Button>
                </div>
              </div>
            </Container>
          </div>
        ) : null}
      </ModalShell>

      <ImageLightbox
        items={active?.gallery ?? []}
        activeIndex={isOpen ? lightboxIdx : null}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </>
  );
}
