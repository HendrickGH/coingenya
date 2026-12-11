"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Section } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
import { cx } from "@/lib/cx";
import type { FaqItem } from "@/types/content";

interface FaqBandProps {
  eyebrow: string;
  heading: string;
  items: FaqItem[];
  tone?: "canvas" | "bone";
  id?: string;
}

/**
 * Preguntas frecuentes enfocadas en objeciones comerciales con datos estructurados FAQPage.
 */
export function FaqBand({
  eyebrow,
  heading,
  items,
  tone = "canvas",
  id = "preguntas-frecuentes",
}: FaqBandProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReduced = useReducedMotion();

  if (items.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <Section id={id} tone={tone} density="default">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="flex items-center gap-2 text-brand-bronze">
              <Icon name="help-circle" className="h-4 w-4" />
              <Text variant="eyebrow" className="text-brand-bronze">
                {eyebrow}
              </Text>
            </div>
            <Heading as="h2" size="lg" tone="light">
              {heading}
            </Heading>
            <Text variant="base" className="max-w-sm text-ink-muted">
              Respuestas directas sobre honorarios, tiempos, gestoría y supervisión técnica antes de iniciar obra.
            </Text>
          </div>

          <div className="divide-y divide-bone-line border-y border-bone-line lg:col-span-8">
            {items.map((item, idx) => {
              const isOpen = openIndex === idx;
              const panelId = `${id}-panel-${idx}`;

              return (
                <div key={item.question} className="bg-transparent">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-6 py-5 text-left transition-colors hover:text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-navy"
                  >
                    <span className="font-display text-base font-medium leading-snug text-ink sm:text-lg">
                      {item.question}
                    </span>
                    <Icon
                      name="chevron-down"
                      className={cx(
                        "h-5 w-5 shrink-0 text-brand-bronze transition-transform duration-200",
                        isOpen && "rotate-180",
                      )}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={panelId}
                        initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={prefersReduced ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: prefersReduced ? 0 : 0.22, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 pr-8 text-sm leading-relaxed text-ink-muted sm:text-base">
                          {item.answer}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
}
