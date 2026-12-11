"use client";

import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { AnimatedCheck } from "@/components/atoms/AnimatedCheck";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Photo } from "@/components/atoms/Photo";
import { Text } from "@/components/atoms/Text";
import { ModalShell } from "@/components/molecules/ModalShell";
import { ARCHITECTURAL_EASE, TACTILE_SPRING } from "@/lib/motion/presets";
import { stripEditorialMarkup } from "@/lib/typography/editorial-spans";
import type { ServiceItem } from "@/types/content";

interface ServiceScopeModalProps {
  service: ServiceItem | null;
  whatsappNumber: string;
  onClose: () => void;
}

/**
 * Modal de alcances y entregables con Shared element transition en portada
 * y checks vectoriales animados (`Line drawing`).
 */
export function ServiceScopeModal({
  service,
  whatsappNumber,
  onClose,
}: ServiceScopeModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const [renderedService, setRenderedService] = useState<ServiceItem | null>(
    service,
  );

  if (service && service !== renderedService) {
    setRenderedService(service);
  }

  const handleExitComplete = useCallback(() => {
    if (!service) {
      setRenderedService(null);
    }
  }, [service]);

  const active = service ?? renderedService;
  const isOpen = Boolean(service);

  const cleanTitle = active ? stripEditorialMarkup(active.title) : "";
  const whatsappText = active
    ? `Hola Coingenya, requiero información técnica sobre ${cleanTitle}.`
    : "";

  return (
    <ModalShell
      open={isOpen}
      onClose={onClose}
      onExitComplete={handleExitComplete}
      dialogKey={active?.slug ?? "service"}
      title={cleanTitle || "Alcances del servicio"}
    >
      {active ? (
        <div className="space-y-6 pr-6 sm:pr-0">
          <div className="space-y-2">
            <Text variant="label" className="text-brand-bronze">
              {active.eyebrow}
            </Text>
            <Heading as="h3" size="xl" tone="light">
              {active.title}
            </Heading>
          </div>

          <motion.div
            layoutId={
              isOpen && !prefersReducedMotion
                ? `service-cover-${active.slug}`
                : undefined
            }
            transition={TACTILE_SPRING}
            className="w-full"
          >
            <Photo
              src={active.coverImage.src}
              alt={active.coverImage.alt}
              aspect="16/9"
              sizes="(max-width: 768px) 100vw, 720px"
            />
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08, ease: ARCHITECTURAL_EASE }}
            className="space-y-6"
          >
            <Text variant="base" className="text-ink-muted">
              {active.details}
            </Text>

            <div className="border-t-2 border-brand-navy bg-ivory p-6">
              <Text variant="label" className="mb-4 block text-brand-navy">
                Alcances y entregables incluidos
              </Text>
              <ul className="space-y-2.5">
                {active.deliverables.map((item, idx) => (
                  <li
                    key={`${item}-${idx}`}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-ink"
                  >
                    <AnimatedCheck
                      delay={0.05 * idx}
                      className="mt-1 text-brand-navy"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Button
                href="/contacto"
                variant="primary"
                arrow
                onClick={onClose}
              >
                Solicitar Alcance
              </Button>
              <Button
                href={buildWhatsAppUrl(whatsappNumber, whatsappText)}
                external
                variant="secondary"
              >
                Consultar por WhatsApp
              </Button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </ModalShell>
  );
}
