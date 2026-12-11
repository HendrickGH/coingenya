"use client";

import { useEffect, useRef, useState } from "react";
import {
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { cx } from "@/lib/cx";
import { Container } from "@/components/atoms/Container";
import { LineDrawingFrame } from "@/components/atoms/LineDrawingFrame";
import { Photo } from "@/components/atoms/Photo";
import { Reveal } from "@/components/atoms/Reveal";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
import { TextMorph } from "@/components/atoms/TextMorph";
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
 * contextual con zoom ligado al scroll, riel vertical, TextMorph en el título activo
 * y Accordion por paso; en móvil despliega los pasos con Reveal geométrico.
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
  const stepsColRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: stepsColRef,
    offset: ["start center", "end center"],
  });
  const railScaleY = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });
  const previewScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1, 1.04]);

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
          {/* Columna de pasos con riel de avance acoplado al scroll */}
          <LayoutGroup id="methodology-steps">
            <div
              ref={stepsColRef}
              className="relative lg:col-span-6 lg:pl-6"
            >
              {/* Riel de lectura vertical (desktop) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-0 hidden w-[2px] bg-ink/10 lg:block"
              >
                {!reduceMotion ? (
                  <motion.div
                    className="h-full w-full origin-top bg-brand-navy will-change-transform"
                    style={{ scaleY: railScaleY }}
                  />
                ) : null}
              </div>

              <div className="space-y-6 lg:space-y-8">
                {steps.map((step, idx) => (
                  <Reveal
                    key={step.stepNumber}
                    variant="blur-up"
                    delay={Math.min(idx * 0.05, 0.2)}
                  >
                    <div
                      ref={(el) => {
                        stepRefs.current[idx] = el;
                      }}
                      data-step-index={idx}
                    >
                      <ProcessStepCard
                        step={step}
                        active={idx === activeIndex}
                        layoutId="methodology-active-bar"
                        onActivate={() => handleSelectStep(idx)}
                      />
                      {/* Vista móvil: fotografía inline junto a su paso */}
                      <Reveal variant="clip" className="mt-3 lg:hidden">
                        <Photo
                          src={step.image.src}
                          alt={step.image.alt}
                          aspect="16/10"
                          sizes="100vw"
                        />
                      </Reveal>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </LayoutGroup>

          {/* Columna sticky desktop con zoom Scroll-driven, marco CAD y TextMorph */}
          <div className="hidden lg:col-span-6 lg:sticky lg:top-[calc(var(--chrome-h)+2rem)] lg:block">
            <Reveal variant="pop" delay={0.1}>
              <LineDrawingFrame tone="dark">
                <div className="bg-ink p-4 text-canvas">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-elevated">
                    <motion.div
                      style={reduceMotion ? undefined : { scale: previewScale }}
                      className="relative h-full w-full will-change-transform"
                    >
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
                              : "transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
                            idx === activeIndex
                              ? "opacity-100 z-10"
                              : "opacity-0 z-0",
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
                    </motion.div>
                  </div>

                  <div className="flex items-center justify-between gap-4 px-2 pt-4 pb-1">
                    <div className="min-w-0">
                      <Text variant="label" className="text-brand-sand">
                        {activeStep.eyebrow}
                      </Text>
                      <p className="mt-1 font-display text-sm font-medium text-white">
                        <TextMorph text={activeStep.title} />
                      </p>
                    </div>
                    <span className="shrink-0 font-display text-lg font-semibold tabular-nums text-brand-sand">
                      {activeStep.stepNumber} /{" "}
                      {String(steps.length).padStart(2, "0")}
                    </span>
                  </div>
                </div>
              </LineDrawingFrame>
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}
