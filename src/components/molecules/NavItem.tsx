import Link from "next/link";
import { cx } from "@/lib/cx";

interface NavItemProps {
  href: string;
  label: string;
  active?: boolean;
  tone?: "light" | "dark";
  onClick?: () => void;
  className?: string;
}

/**
 * Enlace individual de navegación principal con área táctil mínima accesible.
 */
export function NavItem({
  href,
  label,
  active = false,
  tone = "light",
  onClick,
  className,
}: NavItemProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cx(
        "inline-flex min-h-[44px] items-center font-display text-xs uppercase tracking-[0.14em] transition-colors duration-200",
        tone === "dark"
          ? active
            ? "font-semibold text-white underline decoration-brand-sand underline-offset-8"
            : "text-white/80 hover:text-white"
          : active
            ? "font-semibold text-brand-navy underline decoration-brand-navy underline-offset-8"
            : "text-ink-muted hover:text-ink",
        className,
      )}
    >
      {label}
    </Link>
  );
}
