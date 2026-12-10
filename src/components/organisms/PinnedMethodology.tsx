"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { Container } from "@/components/atoms/Container";
import { Photo } from "@/components/atoms/Photo";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
import { ProcessStepCard } from "@/components/molecules/ProcessStepCard";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import type { MethodologyStep } from "@/types/content";

interface PinnedMethodologyProps {
  eyebrow: string;
  heading: string;
  body: string;
  steps: MethodologyStep[];
  tone?: SectionTone;
}

/**
 * Bloque Pinned Scrollytelling ("Cómo trabajamos"): en desktop fija la fotografía
 * contextual a la derecha mientras los pasos 01..N avanzan por scroll en la
 * columna izquierda; en móvil fluye verticalmente sin superposiciones.
 */
export function PinnedMethodology({
  eyebrow,
  heading,
  body,
  steps,
  tone = "bone",
}: PinnedMethodologyProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (steps.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-step-index"));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        }
      },
      {
        rootMargin: "-38% 0px -42% 0px",
        threshold: 0.05,
      },
    );

    for (const el of stepRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [steps.length]);

  const activeStep = steps[activeIndex] ?? steps[0];

  const handleSelectStep = (idx: number) => {
    setActiveIndex(idx);
    stepRefs.current[idx]?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center",
    });
  };

  if (steps.length === 0) return null;

  return (
    <Section id="metodologia" tone={tone}>
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          body={body}
          className="mb-14 lg:mb-16"
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Columna de pasos */}
          <div className="space-y-6 lg:col-span-6 lg:space-y-12">
            {steps.map((step, idx) => (
              <div
                key={step.stepNumber}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                data-step-index={idx}
              >
                <ProcessStepCard
                  step={step}
                  active={idx === activeIndex}
                  onActivate={() => handleSelectStep(idx)}
                />
                {/* Vista móvil: fotografía inline junto a su paso */}
                <div className="mt-3 lg:hidden">
                  <Photo
                    src={step.image.src}
                    alt={step.image.alt}
                    aspect="16/10"
                    sizes="100vw"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Columna sticky desktop */}
          <div className="hidden lg:col-span-6 lg:sticky lg:top-[calc(var(--chrome-h)+2rem)] lg:block">
            <div className="bg-ink p-4 text-canvas">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-elevated">
                {steps.map((step, idx) => (
                  <div
                    key={step.stepNumber}
                    aria-hidden={idx !== activeIndex}
                    className={cx(
                      "absolute inset-0",
                      reduceMotion
                        ? idx === activeIndex
                          ? "opacity-100"
                          : "opacity-0"
                        : "transition-opacity duration-300 ease-out",
                      idx === activeIndex ? "opacity-100 z-10" : "opacity-0 z-0",
                    )}
                  >
                    <Photo
                      src={step.image.src}
                      alt={step.image.alt}
                      aspect="4/3"
                      sizes="50vw"
                      surface="ink"
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-4 px-2 pt-4 pb-1">
                <div>
                  <Text variant="label" className="text-brand-sand">
                    {activeStep.eyebrow}
                  </Text>
                  <p className="mt-1 font-display text-sm font-medium text-white">
                    {activeStep.title}
                  </p>
                </div>
                <span className="font-display text-lg font-semibold tabular-nums text-brand-sand">
                  {activeStep.stepNumber} /{" "}
                  {String(steps.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
