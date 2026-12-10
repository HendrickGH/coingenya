"use client";

import { useEffect, useRef, useState } from "react";
import {
  LayoutGroup,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { cx } from "@/lib/cx";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Photo } from "@/components/atoms/Photo";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { Text } from "@/components/atoms/Text";
import { ARCHITECTURAL_EASE, TACTILE_SPRING } from "@/lib/motion/presets";
import type { HeroSlide, MediaAsset } from "@/types/content";

interface HeroSectionProps {
  variant: "home" | "page";
  eyebrow: string;
  headline: string;
  subheadline: string;
  slides?: HeroSlide[];
  image?: MediaAsset;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

const SLIDE_INTERVAL_MS = 5500;

/**
 * Hero reutilizable para la portada principal (`variant="home"`) y las páginas
 * secundarias (`variant="page"`), con Parallax sutil y entrada orquestada.
 */
export function HeroSection({
  variant,
  eyebrow,
  headline,
  subheadline,
  slides,
  image,
  primaryCtaLabel,
  primaryCtaHref,
  secondaryCtaLabel,
  secondaryCtaHref,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  const mediaList: Array<MediaAsset & { captionLabel?: string }> =
    slides && slides.length > 0 ? slides : image ? [image] : [];

  useEffect(() => {
    if (mediaList.length <= 1 || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % mediaList.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [mediaList.length, reduceMotion]);

  const isHome = variant === "home";

  return (
    <section
      ref={sectionRef}
      className={cx(
        "relative flex w-full items-end overflow-hidden bg-ink text-canvas",
        isHome
          ? "min-h-[calc(100svh-var(--chrome-h))] py-14 sm:py-20"
          : "min-h-[54svh] py-14 sm:py-20",
      )}
    >
      {/* Fondo fotográfico con Parallax arquitectónico */}
      <motion.div
        style={reduceMotion ? undefined : { y: bgY }}
        className="pointer-events-none absolute inset-x-0 -top-[10%] -bottom-[10%] will-change-transform"
      >
        {mediaList.map((item, idx) => {
          const isCurrent = idx === activeSlide;
          return (
            <div
              key={item.src}
              className={cx(
                "absolute inset-0 transition-[opacity,transform] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isCurrent ? "opacity-100 scale-100" : "opacity-0 scale-[1.04]",
              )}
            >
              <Photo
                src={item.src}
                alt={item.alt}
                aspect="auto"
                sizes="100vw"
                priority={idx === 0}
                surface="ink"
                className="h-full w-full"
              />
            </div>
          );
        })}
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/60 to-ink/40"
      />

      {/* Contenido en primer plano con orquestación escalonada */}
      <Container className="relative z-10 w-full">
        <StaggerGroup
          trigger="mount"
          stagger={0.08}
          delayChildren={0.04}
          className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12"
        >
          <div className="space-y-4 lg:col-span-8">
            <StaggerItem>
              <Text as="p" variant="eyebrow" className="text-brand-sand">
                {eyebrow}
              </Text>
            </StaggerItem>
            <StaggerItem>
              <Heading
                as="h1"
                size={isHome ? "display" : "xl"}
                className="max-w-[20ch] text-white"
              >
                {headline}
              </Heading>
            </StaggerItem>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <StaggerItem>
              <Text variant="base" className="text-white/90">
                {subheadline}
              </Text>
            </StaggerItem>

            {primaryCtaLabel && primaryCtaHref ? (
              <StaggerItem>
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                  <Button href={primaryCtaHref} variant="primary" arrow>
                    {primaryCtaLabel}
                  </Button>
                  {secondaryCtaLabel && secondaryCtaHref ? (
                    <Button href={secondaryCtaHref} variant="outline">
                      {secondaryCtaLabel}
                    </Button>
                  ) : null}
                </div>
              </StaggerItem>
            ) : null}

            {mediaList.length > 1 ? (
              <StaggerItem>
                <div
                  aria-label="Obra destacada en portada"
                  className="space-y-2.5 pt-2"
                >
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-white/75 tabular-nums">
                    <motion.span
                      key={activeSlide}
                      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: ARCHITECTURAL_EASE }}
                    >
                      {mediaList[activeSlide]?.captionLabel}
                    </motion.span>
                    <span>
                      {String(activeSlide + 1).padStart(2, "0")} /{" "}
                      {String(mediaList.length).padStart(2, "0")}
                    </span>
                  </div>

                  <LayoutGroup id="hero-slide-dots">
                    <div className="flex items-center gap-1.5">
                      {mediaList.map((item, idx) => {
                        const selected = idx === activeSlide;
                        return (
                          <button
                            key={item.src}
                            type="button"
                            onClick={() => setActiveSlide(idx)}
                            aria-label={`Mostrar obra ${idx + 1}: ${item.captionLabel || item.alt}`}
                            className="relative h-1 flex-1 bg-white/20 cursor-pointer"
                          >
                            {selected ? (
                              <motion.span
                                layoutId="hero-active-slide-bar"
                                transition={TACTILE_SPRING}
                                className="absolute inset-0 bg-brand-sand"
                              />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </LayoutGroup>
                </div>
              </StaggerItem>
            ) : null}
          </div>
        </StaggerGroup>
      </Container>
    </section>
  );
}
