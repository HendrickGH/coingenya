"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { Container } from "@/components/atoms/Container";
import { LineDrawingFrame } from "@/components/atoms/LineDrawingFrame";
import { Photo } from "@/components/atoms/Photo";
import { Reveal } from "@/components/atoms/Reveal";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
import { TextMorph } from "@/components/atoms/TextMorph";
import { ProcessStepCard } from "@/components/molecules/ProcessStepCard";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ARCHITECTURAL_EASE } from "@/lib/motion/presets";
import type { MethodologyStep } from "@/types/content";

interface PinnedMethodologyProps {
  eyebrow: string;
  heading: string;
  body: string;
  steps: MethodologyStep[];
  tone?: SectionTone;
}

/**
 * Bloque Pinned Scrollytelling ("Cómo trabajamos"): en desktop (`lg+`) activa
 * el paso visible al scrollear y fija la fotografía contextual con máscara/zoom;
 * en móvil evita expandir acordeones automáticamente para no provocar saltos de scroll.
 */
export function PinnedMethodology({
  eyebrow,
  heading,
  body,
  steps,
  tone = "bone",
}: PinnedMethodologyProps) {
  const groupId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stepsColRef = useRef<HTMLDivElement>(null);
  const lastObservedIndexRef = useRef(0);
  const suppressObserverRef = useRef(false);
  const suppressTimerRef = useRef<number | null>(null);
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

    const mq = window.matchMedia("(min-width: 1024px)");
    let observer: IntersectionObserver | null = null;

    const setupObserver = () => {
      observer?.disconnect();
      observer = null;
      if (!mq.matches) return;

      observer = new IntersectionObserver(
        (entries) => {
          if (suppressObserverRef.current) return;
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const idx = Number(entry.target.getAttribute("data-step-index"));
              if (!Number.isNaN(idx) && idx !== lastObservedIndexRef.current) {
                lastObservedIndexRef.current = idx;
                setActiveIndex(idx);
                setOpenIndex(idx);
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
    };

    setupObserver();
    mq.addEventListener("change", setupObserver);

    return () => {
      mq.removeEventListener("change", setupObserver);
      observer?.disconnect();
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
    };
  }, [steps.length]);

  const activeStep = steps[activeIndex] ?? steps[0];

  const handleToggleStep = (idx: number) => {
    lastObservedIndexRef.current = idx;
    setActiveIndex(idx);
    const willOpen = openIndex !== idx;
    setOpenIndex(willOpen ? idx : null);

    if (
      willOpen &&
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 1024px)").matches
    ) {
      suppressObserverRef.current = true;
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
      suppressTimerRef.current = window.setTimeout(() => {
        suppressObserverRef.current = false;
      }, 750);
      stepRefs.current[idx]?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "center",
      });
    }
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
          <LayoutGroup id={`methodology-steps-${groupId}`}>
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
                  <div
                    key={`${step.stepNumber}-${idx}`}
                    ref={(el) => {
                      stepRefs.current[idx] = el;
                    }}
                    data-step-index={idx}
                  >
                    <ProcessStepCard
                      step={step}
                      active={idx === activeIndex}
                      expanded={openIndex === idx}
                      layoutId={`methodology-active-bar-${groupId}`}
                      onToggle={() => handleToggleStep(idx)}
                    />
                    {/* Vista móvil: fotografía inline con Reveal + Parallax */}
                    <div className="mt-3 lg:hidden">
                      <Photo
                        src={step.image.src}
                        alt={step.image.alt}
                        aspect="16/10"
                        sizes="100vw"
                        reveal={idx % 2 === 0 ? "up" : "left"}
                        parallax
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </LayoutGroup>

          {/* Columna sticky desktop con zoom Scroll-driven, wipe por máscara y TextMorph */}
          <div className="hidden lg:col-span-6 lg:sticky lg:top-[calc(var(--chrome-h)+2rem)] lg:block">
            <Reveal variant="pop" delay={0.1}>
              <LineDrawingFrame tone="dark">
                <div className="bg-ink p-4 text-canvas">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-elevated">
                    <motion.div
                      style={reduceMotion ? undefined : { scale: previewScale }}
                      className="relative h-full w-full will-change-transform"
                    >
                      {steps.map((step, idx) => {
                        const isCurrent = idx === activeIndex;
                        return (
                          <motion.div
                            key={`${step.stepNumber}-${idx}`}
                            aria-hidden={!isCurrent}
                            initial={false}
                            animate={
                              reduceMotion
                                ? { opacity: isCurrent ? 1 : 0 }
                                : {
                                    opacity: isCurrent ? 1 : 0,
                                    scale: isCurrent ? 1 : 1.09,
                                    clipPath: isCurrent
                                      ? "inset(0% 0% 0% 0%)"
                                      : "inset(10% 0% 0% 0%)",
                                  }
                            }
                            transition={{
                              duration: 0.62,
                              ease: ARCHITECTURAL_EASE,
                            }}
                            style={{ zIndex: isCurrent ? 10 : 0 }}
                            className="absolute inset-0 will-change-transform"
                          >
                            <Photo
                              src={step.image.src}
                              alt={step.image.alt}
                              aspect="4/3"
                              sizes="50vw"
                              surface="ink"
                            />
                          </motion.div>
                        );
                      })}
                    </motion.div>
                  </div>

                  <div className="flex items-center justify-between gap-6 px-2 pt-5 pb-1">
                    <div className="min-w-0">
                      <Text variant="label" className="text-brand-sand">
                        {activeStep.eyebrow}
                      </Text>
                      <p className="mt-1.5 font-display text-base font-medium leading-snug text-white sm:text-lg">
                        <TextMorph text={activeStep.title} />
                      </p>
                    </div>
                    <span className="shrink-0 font-editorial italic text-lg tabular-nums text-brand-champagne">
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
