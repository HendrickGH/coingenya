"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { buildWhatsAppUrl, normalizeHandle } from "@/lib/whatsapp";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { EditorialText } from "@/components/atoms/EditorialText";
import { Icon } from "@/components/atoms/Icon";
import { Logo } from "@/components/atoms/Logo";
import { Reveal } from "@/components/atoms/Reveal";
import { Rule } from "@/components/atoms/Rule";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { Text } from "@/components/atoms/Text";
import { OVERSHOOT_POP_SPRING } from "@/lib/motion/presets";
import type { SiteConfig } from "@/types/content";

interface SiteFooterProps {
  site: SiteConfig;
}

/**
 * Pie de página institucional sobre fondo oscuro `--color-ink` con cascada por columna
 * y separador animado `Line drawing`.
 */
export function SiteFooter({ site }: SiteFooterProps) {
  const prefersReducedMotion = useReducedMotion();
  const whatsappUrl = buildWhatsAppUrl(
    site.whatsappNumber,
    site.whatsappDefaultMessage,
  );
  const instagramHandle = normalizeHandle(site.instagramHandle);
  const tiktokHandle = normalizeHandle(site.tiktokHandle);

  return (
    <footer className="bg-ink text-canvas pt-16 pb-10 sm:pt-20">
      <Container>
        <StaggerGroup
          stagger={0.08}
          delayChildren={0.04}
          className="grid grid-cols-1 gap-12 pb-14 md:grid-cols-12"
        >
          {/* Identidad y propósito */}
          <StaggerItem
            variant="blur-up"
            className="space-y-5 border-t border-white/15 pt-6 md:col-span-4"
          >
            <Logo src={site.logoDarkGround} alt={site.brandName} />
            <Text variant="base" className="max-w-[34ch] text-canvas/85">
              <EditorialText text={site.valueStatement} tone="dark" />
            </Text>
            <Text variant="sm" className="text-brand-champagne">
              {site.coverage}
            </Text>
          </StaggerItem>

          {/* Rutas */}
          <StaggerItem className="space-y-4 border-t border-white/15 pt-6 md:col-span-2">
            <Text variant="label" className="text-brand-sand">
              Navegación
            </Text>
            <ul className="space-y-2.5 text-sm">
              {site.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-1 text-canvas/80 transition-all duration-200 hover:translate-x-1.5 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </StaggerItem>

          {/* Sectores */}
          <StaggerItem className="space-y-4 border-t border-white/15 pt-6 md:col-span-3">
            <Text variant="label" className="text-brand-sand">
              Sectores
            </Text>
            <ul className="space-y-2.5 text-sm text-canvas/80">
              {site.sectors.map((sector) => (
                <li key={sector}>{sector}</li>
              ))}
            </ul>
          </StaggerItem>

          {/* Contacto Directo */}
          <StaggerItem
            variant="pop"
            className="border-t border-brand-champagne/40 bg-surface-elevated/55 px-6 pt-6 pb-6 md:col-span-3"
          >
            <div className="space-y-4">
              <Text variant="label" className="text-brand-champagne">
                Contacto Directo
              </Text>
              <div className="space-y-4 text-sm text-canvas/80">
                {site.directors.slice(0, 2).map((dir, idx) => (
                  <div key={`${dir.email}-${idx}`} className="space-y-1">
                    <p className="font-display font-medium text-white">
                      {dir.name}
                    </p>
                    <div className="flex flex-col text-xs tabular-nums text-canvas/75">
                      {dir.phone
                        .split("·")
                        .map((part) => part.trim())
                        .filter(Boolean)
                        .map((phonePart, pIdx) => (
                          <span
                            key={`${phonePart}-${pIdx}`}
                            className="whitespace-nowrap"
                          >
                            {phonePart}
                          </span>
                        ))}
                    </div>
                    <a
                      href={`mailto:${dir.email}`}
                      className="inline-block text-xs underline decoration-white/30 underline-offset-4 transition-colors hover:text-brand-champagne"
                    >
                      {dir.email}
                    </a>
                  </div>
                ))}
                <div className="pt-1">
                  <Button
                    href={whatsappUrl}
                    external
                    variant="inverse"
                    size="sm"
                    arrow
                    className="w-full sm:w-auto"
                  >
                    WhatsApp Comercial
                  </Button>
                </div>
                <div className="flex flex-wrap gap-4 pt-1 text-xs text-canvas/75">
                  {instagramHandle ? (
                    <a
                      href={`https://www.instagram.com/${instagramHandle}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-brand-champagne"
                    >
                      IG: @{instagramHandle}
                    </a>
                  ) : null}
                  {tiktokHandle ? (
                    <a
                      href={`https://www.tiktok.com/@${tiktokHandle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-brand-champagne"
                    >
                      TK: @{tiktokHandle}
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </StaggerItem>
        </StaggerGroup>

        <Rule tone="dark" />

        <Reveal
          variant="fade"
          delay={0.1}
          className="flex flex-col items-start justify-between gap-4 pt-8 text-xs text-canvas/65 sm:flex-row sm:items-center"
        >
          <p>{site.copyright}</p>
          <motion.button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            whileHover={prefersReducedMotion ? undefined : { y: -3 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
            transition={OVERSHOOT_POP_SPRING}
            className="group inline-flex min-h-[44px] items-center gap-2 font-display text-xs uppercase tracking-[0.14em] text-canvas/85 transition-colors hover:text-brand-champagne cursor-pointer"
          >
            <span>Volver arriba</span>
            <Icon
              name="arrow-up"
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-1"
            />
          </motion.button>
        </Reveal>
      </Container>
    </footer>
  );
}
