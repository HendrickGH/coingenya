"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import { cx } from "@/lib/cx";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  acquireBodyScrollLock,
  registerModalLayer,
} from "@/lib/dom/modal-manager";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Icon } from "@/components/atoms/Icon";
import { Logo } from "@/components/atoms/Logo";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { NavItem } from "@/components/molecules/NavItem";
import { EstimatorModal } from "@/components/organisms/EstimatorModal";
import {
  ARCHITECTURAL_EASE,
  OVERSHOOT_POP_SPRING,
  TACTILE_SPRING,
} from "@/lib/motion/presets";
import type { SiteConfig } from "@/types/content";

interface SiteHeaderProps {
  site: SiteConfig;
  estimatorNotice?: string;
}

/**
 * Cabecera principal smart-sticky con subrayado compartido (`layoutId`), drawer móvil
 * Origin-aware cerrable por Swipe to dismiss y medición dinámica de altura.
 */
export function SiteHeader({ site, estimatorNotice }: SiteHeaderProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const headerRef = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [estimatorOpen, setEstimatorOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (mobileOpen) {
      setMobileOpen(false);
    }
  }

  useEffect(() => {
    const updateChromeHeight = () => {
      if (headerRef.current) {
        document.documentElement.style.setProperty(
          "--chrome-h",
          `${headerRef.current.offsetHeight}px`,
        );
      }
    };

    updateChromeHeight();
    window.addEventListener("resize", updateChromeHeight);
    return () => window.removeEventListener("resize", updateChromeHeight);
  }, []);

  useEffect(() => {
    // Scroll-linked state: `scrolled` flips the surface, `hidden` slides the bar.
    // Direction is measured from an anchor that resets whenever the direction
    // changes, so slow scrolling accumulates distance instead of being
    // discarded frame by frame (a per-frame delta never reaches the threshold).
    const HIDE_AFTER = 60;
    const SOLID_AFTER = 200;
    const HIDE_DELTA = 10;
    const SHOW_DELTA = 6;

    let lastY = window.scrollY;
    let anchorY = lastY;
    let direction: "down" | "up" | null = null;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.max(window.scrollY, 0);
        setScrolled(y > SOLID_AFTER);

        if (y !== lastY) {
          const next = y > lastY ? "down" : "up";
          if (next !== direction) {
            direction = next;
            anchorY = lastY;
          }
        }

        if (!mobileOpen) {
          if (y <= HIDE_AFTER) {
            setHidden(false);
          } else if (direction === "down" && y - anchorY > HIDE_DELTA) {
            setHidden(true);
          } else if (direction === "up" && anchorY - y > SHOW_DELTA) {
            setHidden(false);
          }
        }

        lastY = y;
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    const releaseScrollLock = acquireBodyScrollLock();
    const layer = registerModalLayer();

    const mq = window.matchMedia("(min-width: 1024px)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileOpen(false);
      }
    };
    mq.addEventListener("change", handleMediaChange);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && layer.isTop()) {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      mq.removeEventListener("change", handleMediaChange);
      window.removeEventListener("keydown", onKey);
      layer.unregister();
      releaseScrollLock();
    };
  }, [mobileOpen]);

  const primaryPhone = site.directors[0]?.phone.split("·")[0]?.trim() ?? "";
  const brandInfo = {
    brandName: site.brandName,
    tagline: site.tagline,
    logoPath: site.logoLightGround,
    coverage: site.coverage,
    phoneDisplay: primaryPhone || undefined,
    email: site.directors[0]?.email,
  };
  const effectiveSurface = mobileOpen ? "page" : scrolled ? "page" : "hero";

  return (
    <>
      <header
        ref={headerRef}
        data-surface={effectiveSurface}
        className={cx(
          "chrome-header fixed top-0 left-0 right-0 z-40 w-full will-change-transform",
          hidden && "chrome-header--hidden",
        )}
      >
      {/* Franja superior institucional */}
      <div className="chrome-topbar relative isolate text-canvas">
        <Container className="flex h-10 items-center justify-end sm:justify-between font-display text-xs tracking-[0.12em]">
          <span className="hidden truncate uppercase text-brand-champagne sm:inline">
            {site.tagline}
          </span>
          <div className="hidden items-center gap-6 sm:flex">
            {primaryPhone ? (
              <a
                href={`tel:${primaryPhone.replace(/[^+\d]/g, "")}`}
                className="inline-flex items-center gap-1.5 text-canvas/85 transition-colors hover:text-white tabular-nums"
              >
                <Icon name="phone" className="h-3.5 w-3.5" />
                <span>{primaryPhone}</span>
              </a>
            ) : null}
            <a
              href={buildWhatsAppUrl(
                site.whatsappNumber,
                site.whatsappDefaultMessage,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border-l border-white/15 pl-6 text-canvas/85 transition-colors hover:text-brand-champagne"
            >
              <Icon name="whatsapp" className="h-3.5 w-3.5" />
              <span>WhatsApp Directo</span>
            </a>
          </div>
        </Container>
      </div>

      {/* Navegación principal */}
      <Container className="flex h-18 items-center justify-between gap-4 sm:h-20">
        <motion.div
          whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
          transition={TACTILE_SPRING}
        >
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center"
            aria-label={`${site.brandName} — Inicio`}
          >
            <span className="inline-grid">
              <Logo
                src={site.logoLightGround}
                alt={site.brandName}
                className="chrome-logo-solid col-start-1 row-start-1"
                priority
              />
              <Logo
                src={site.logoDarkGround}
                alt=""
                className="chrome-logo-hero col-start-1 row-start-1"
                priority
              />
            </span>
          </Link>
        </motion.div>

        <LayoutGroup id="desktop-nav">
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-7 lg:flex"
          >
            {site.navigation.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <NavItem
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  active={active}
                  layoutId="desktop-nav-underline"
                  className="chrome-fg"
                />
              );
            })}
          </nav>
        </LayoutGroup>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            onClick={() => setEstimatorOpen(true)}
            variant="primary"
            size="sm"
            className="chrome-cta hidden sm:inline-flex"
          >
            Cotizar Proyecto
          </Button>

          <motion.button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            transition={OVERSHOOT_POP_SPRING}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            className="chrome-burger inline-flex h-11 w-11 items-center justify-center bg-bone text-ink hover:bg-bone-hover lg:hidden cursor-pointer"
          >
            <Icon name={mobileOpen ? "close" : "menu"} className="h-5 w-5" />
          </motion.button>
        </div>
      </Container>
    </header>

      {/* Menú móvil Origin-aware fuera de <header> para no atrapar `fixed` bajo transform */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="mobile-navigation"
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, scale: 0.94, y: -10 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, scale: 0.96, y: -14 }
            }
            transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
            style={{ transformOrigin: "top right" }}
            drag={prefersReducedMotion ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.25, bottom: 0.06 }}
            onDragEnd={(_, info) => {
              if (info.offset.y < -80 || info.velocity.y < -380) {
                setMobileOpen(false);
              }
            }}
            className="fixed inset-x-0 top-[var(--chrome-h)] bottom-0 z-[55] flex flex-col justify-between bg-ink px-6 pt-4 pb-8 text-canvas lg:hidden"
          >
            <div className="space-y-4">
              <div
                aria-hidden="true"
                className="mx-auto h-1 w-12 bg-white/25"
              />
              <nav aria-label="Navegación móvil" className="flex flex-col">
                <StaggerGroup
                  trigger="mount"
                  stagger={0.055}
                  delayChildren={0.06}
                  className="flex flex-col gap-2"
                >
                  {site.navigation.map((item) => {
                    const active =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href);
                    return (
                      <StaggerItem key={item.href} variant="left">
                        <NavItem
                          href={item.href}
                          label={item.label}
                          active={active}
                          tone="dark"
                          onClick={() => setMobileOpen(false)}
                          className="py-3 text-base"
                        />
                      </StaggerItem>
                    );
                  })}
                </StaggerGroup>
              </nav>
            </div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.32,
                delay: 0.22,
                ease: ARCHITECTURAL_EASE,
              }}
              className="space-y-4 pt-6"
            >
              <Button
                type="button"
                variant="inverse"
                arrow
                onClick={() => {
                  setMobileOpen(false);
                  setEstimatorOpen(true);
                }}
                className="w-full"
              >
                Cotizar Proyecto
              </Button>
              <p className="text-sm text-canvas/75">{site.coverage}</p>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <EstimatorModal
        open={estimatorOpen}
        onClose={() => setEstimatorOpen(false)}
        whatsappNumber={site.whatsappNumber}
        estimatorNotice={estimatorNotice}
        brandInfo={brandInfo}
      />
    </>
  );
}
