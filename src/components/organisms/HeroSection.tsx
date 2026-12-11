"use client";

import { useEffect, useId, useRef, useState } from "react";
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
import { MaskText } from "@/components/atoms/MaskText";
import { Photo } from "@/components/atoms/Photo";
import { Reveal } from "@/components/atoms/Reveal";
import { Text } from "@/components/atoms/Text";
import { TextMorph } from "@/components/atoms/TextMorph";
import { ARCHITECTURAL_EASE, TACTILE_SPRING } from "@/lib/motion/presets";
import type { HeroSlide, MediaAsset } from "@/types/content";

interface HeroSectionProps {
  variant: "home" | "page";
  eyebrow: string;
  headline: string;
  subheadline?: string;
  slides?: HeroSlide[];
  image?: MediaAsset;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  proofLine?: string;
}

const SLIDE_INTERVAL_MS = 5500;

/**
 * Hero multi-capa con Parallax diferencial, Ken Burns en fotografía de portada,
 * Reveal por máscara + blur en titular y TextMorph en obra destacada.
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
  proofLine,
}: HeroSectionProps) {
  const heroGroupId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const fgLeftY = useTransform(scrollYProgress, [0, 1], ["0px", "-42px"]);
  const fgRightY = useTransform(scrollYProgress, [0, 1], ["0px", "-18px"]);
  const fgOpacity = useTransform(scrollYProgress, [0.45, 1], [1, 0.25]);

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
  const hasSubheadline = Boolean(subheadline && subheadline.trim().length > 0);
  const activeCaption = mediaList[activeSlide]?.captionLabel ?? "";

  const ctaGroup =
    primaryCtaLabel && primaryCtaHref ? (
      <Reveal trigger="mount" variant="pop" delay={0.22}>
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
      </Reveal>
    ) : null;

  return (
    <section
      ref={sectionRef}
      className={cx(
        "relative flex w-full items-end overflow-hidden bg-ink text-canvas",
        isHome
          ? "min-h-[76svh] sm:min-h-[80svh] py-14 sm:py-18"
          : "min-h-[50svh] sm:min-h-[54svh] py-14 sm:py-20",
      )}
    >
      {/* Fondo fotográfico con Parallax y Ken Burns sutil */}
      <motion.div
        style={reduceMotion ? undefined : { y: bgY }}
        className="pointer-events-none absolute inset-x-0 -top-[14%] bottom-0 will-change-transform"
      >
        {mediaList.map((item, idx) => {
          const isCurrent = idx === activeSlide;
          return (
            <motion.div
              key={`${item.src}-${idx}`}
              initial={false}
              animate={
                reduceMotion
                  ? { opacity: isCurrent ? 1 : 0, scale: 1.03 }
                  : {
                      opacity: isCurrent ? 1 : 0,
                      scale: isCurrent ? 1.08 : 1.02,
                    }
              }
              transition={{
                opacity: { duration: 0.9, ease: ARCHITECTURAL_EASE },
                scale: {
                  duration: isCurrent ? SLIDE_INTERVAL_MS / 1000 : 0.8,
                  ease: "linear",
                },
              }}
              className="absolute inset-0 will-change-transform"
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
            </motion.div>
          );
        })}
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/68 to-ink/45"
      />

      {/* Contenido en primer plano con planos Parallax independientes y Mask + Blur reveal */}
      <Container className="relative z-10 w-full">
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          <motion.div
            style={reduceMotion ? undefined : { y: fgLeftY, opacity: fgOpacity }}
            className={cx(
              "will-change-transform",
              hasSubheadline
                ? "space-y-4 lg:col-span-7"
                : "space-y-6 lg:col-span-8",
            )}
          >
            <Reveal trigger="mount" variant="left" delay={0.04}>
              <Text as="p" variant="eyebrow" className="text-brand-sand">
                {eyebrow}
              </Text>
            </Reveal>

            <Heading
              as="h1"
              size={isHome ? "display" : "page"}
              tone="dark"
              className={cx(
                "text-white",
                hasSubheadline ? "max-w-[19ch]" : "max-w-none",
              )}
            >
              <MaskText
                text={headline}
                tone="dark"
                trigger="mount"
                delay={0.08}
                stagger={0.032}
              />
            </Heading>

            {!hasSubheadline && ctaGroup ? (
              <div className="space-y-3 pt-2">
                {ctaGroup}
                {proofLine ? (
                  <Reveal trigger="mount" variant="fade" delay={0.28}>
                    <p className="font-display text-xs uppercase tracking-[0.14em] text-brand-champagne/90">
                      {proofLine}
                    </p>
                  </Reveal>
                ) : null}
              </div>
            ) : null}
          </motion.div>

          {hasSubheadline || mediaList.length > 1 ? (
            <motion.div
              style={
                reduceMotion ? undefined : { y: fgRightY, opacity: fgOpacity }
              }
              className={cx(
                "space-y-6 will-change-transform",
                hasSubheadline
                  ? "border-t border-white/15 pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:border-white/15 lg:pt-0 lg:pl-8"
                  : "lg:col-span-4 lg:pl-4",
              )}
            >
              {hasSubheadline ? (
                <Reveal trigger="mount" variant="blur-up" delay={0.18}>
                  <Text variant="base" className="text-white/90">
                    {subheadline}
                  </Text>
                </Reveal>
              ) : null}

              {hasSubheadline ? ctaGroup : null}

              {mediaList.length > 1 ? (
                <Reveal trigger="mount" variant="fade" delay={0.28}>
                  <div
                    aria-label="Obra destacada en portada"
                    className="space-y-3 pt-2"
                  >
                    <div className="flex items-center justify-between gap-4 font-display text-xs uppercase tracking-[0.14em] text-white/85">
                      <TextMorph text={activeCaption} />
                      <span className="shrink-0 font-editorial italic text-sm normal-case tracking-normal tabular-nums text-brand-champagne">
                        {String(activeSlide + 1).padStart(2, "0")} /{" "}
                        {String(mediaList.length).padStart(2, "0")}
                      </span>
                    </div>

                    <LayoutGroup id={`hero-slide-dots-${heroGroupId}`}>
                      <div className="flex items-center gap-1.5">
                        {mediaList.map((item, idx) => {
                          const selected = idx === activeSlide;
                          return (
                            <button
                              key={`${item.src}-${idx}`}
                              type="button"
                              onClick={() => setActiveSlide(idx)}
                              aria-label={`Mostrar obra ${idx + 1}: ${item.captionLabel || item.alt}`}
                              className="relative h-1.5 flex-1 overflow-hidden bg-white/20 cursor-pointer"
                            >
                              {selected ? (
                                <>
                                  <motion.span
                                    layoutId={`hero-active-slide-bar-${heroGroupId}`}
                                    transition={TACTILE_SPRING}
                                    className="absolute inset-0 bg-brand-sand/35"
                                  />
                                  {!reduceMotion ? (
                                    <motion.span
                                      key={activeSlide}
                                      initial={{ scaleX: 0 }}
                                      animate={{ scaleX: 1 }}
                                      transition={{
                                        duration: SLIDE_INTERVAL_MS / 1000,
                                        ease: "linear",
                                      }}
                                      style={{ transformOrigin: "left" }}
                                      className="absolute inset-0 bg-brand-sand"
                                    />
                                  ) : null}
                                </>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </LayoutGroup>
                  </div>
                </Reveal>
              ) : null}
            </motion.div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
