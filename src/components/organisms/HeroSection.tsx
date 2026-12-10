"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cx } from "@/lib/cx";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Photo } from "@/components/atoms/Photo";
import { Text } from "@/components/atoms/Text";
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
 * secundarias (`variant="page"`), alimentado únicamente por props.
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
  const reduceMotion = useReducedMotion();
  const [activeSlide, setActiveSlide] = useState(0);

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
      className={cx(
        "relative flex w-full items-end overflow-hidden bg-ink text-canvas",
        isHome
          ? "min-h-[calc(100svh-var(--chrome-h))] py-14 sm:py-20"
          : "min-h-[54svh] py-14 sm:py-20",
      )}
    >
      {/* Fondo fotográfico */}
      <div className="absolute inset-0">
        {mediaList.map((item, idx) => (
          <div
            key={item.src}
            className={cx(
              "absolute inset-0 transition-opacity duration-1000",
              idx === activeSlide ? "opacity-100" : "opacity-0",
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
        ))}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/60 to-ink/40"
        />
      </div>

      {/* Contenido en primer plano */}
      <Container className="relative z-10 w-full">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
          className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12"
        >
          <div className="space-y-4 lg:col-span-8">
            <Text as="p" variant="eyebrow" className="text-brand-sand">
              {eyebrow}
            </Text>
            <Heading
              as="h1"
              size={isHome ? "display" : "xl"}
              className="max-w-[20ch] text-white"
            >
              {headline}
            </Heading>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <Text variant="base" className="text-white/90">
              {subheadline}
            </Text>

            {primaryCtaLabel && primaryCtaHref ? (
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
            ) : null}

            {mediaList.length > 1 ? (
              <div
                aria-label="Obra destacada en portada"
                className="flex items-center justify-between pt-2 text-[11px] uppercase tracking-[0.14em] text-white/75 tabular-nums"
              >
                <span>{mediaList[activeSlide]?.captionLabel}</span>
                <span>
                  {String(activeSlide + 1).padStart(2, "0")} /{" "}
                  {String(mediaList.length).padStart(2, "0")}
                </span>
              </div>
            ) : null}
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
