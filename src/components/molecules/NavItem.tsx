"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { cx } from "@/lib/cx";
import { TACTILE_SPRING } from "@/lib/motion/presets";

interface NavItemProps {
  href: string;
  label: string;
  active?: boolean;
  tone?: "light" | "dark";
  layoutId?: string;
  onClick?: () => void;
  className?: string;
}

/**
 * Enlace individual de navegación principal con indicador animado compartido (`layoutId`)
 * y área táctil mínima accesible.
 */
export function NavItem({
  href,
  label,
  active = false,
  tone = "light",
  layoutId,
  onClick,
  className,
}: NavItemProps) {
  const isDark = tone === "dark";

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cx(
        "relative inline-flex min-h-[44px] items-center font-display text-xs uppercase tracking-[0.14em] transition-colors duration-200",
        isDark
          ? active
            ? "font-semibold text-white"
            : "text-white/80 hover:text-white"
          : active
            ? "font-semibold text-brand-navy"
            : "text-ink-muted hover:text-ink",
        className,
      )}
    >
      <span>{label}</span>
      {active ? (
        layoutId ? (
          <motion.span
            layoutId={layoutId}
            transition={TACTILE_SPRING}
            aria-hidden="true"
            className={cx(
              "absolute inset-x-0 bottom-1.5 h-[2px]",
              isDark ? "bg-brand-sand" : "bg-brand-navy",
            )}
          />
        ) : (
          <span
            aria-hidden="true"
            className={cx(
              "absolute inset-x-0 bottom-1.5 h-[2px]",
              isDark ? "bg-brand-sand" : "bg-brand-navy",
            )}
          />
        )
      ) : null}
    </Link>
  );
}
