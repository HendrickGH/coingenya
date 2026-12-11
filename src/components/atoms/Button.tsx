import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon } from "./Icon";

export type ButtonVariant =
  | "primary"
  | "inverse"
  | "secondary"
  | "outline"
  | "ghost";

export type ButtonSize = "sm" | "md";

interface BaseButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: boolean;
  children: ReactNode;
  className?: string;
}

interface ButtonAsLink extends BaseButtonProps {
  href: string;
  external?: boolean;
  onClick?: () => void;
}

interface ButtonAsAction extends BaseButtonProps {
  href?: undefined;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
}

export type ButtonProps = ButtonAsLink | ButtonAsAction;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-navy text-white hover:bg-ink active:scale-[0.98]",
  inverse:
    "bg-canvas text-ink hover:bg-bone active:scale-[0.98]",
  secondary:
    "bg-bone text-ink hover:bg-bone-hover active:scale-[0.98]",
  outline:
    "border border-white/25 bg-ink/55 text-canvas backdrop-blur-[2px] hover:border-canvas hover:bg-canvas hover:text-ink active:scale-[0.98]",
  ghost:
    "text-ink underline decoration-ink/40 underline-offset-8 hover:text-brand-navy hover:decoration-brand-navy px-0!",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[44px] px-5 py-2.5 text-xs sm:whitespace-nowrap",
  md: "min-h-[48px] px-6 py-3.5 text-xs sm:whitespace-nowrap",
};

/**
 * Botón o enlace de acción ortogonal `0px` con target táctil accesible (`>= 44px`).
 */
export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    arrow = false,
    children,
    className,
  } = props;

  const classes = cx(
    "group inline-flex items-center justify-center gap-2.5 rounded-none font-display uppercase tracking-[0.12em] font-medium transition-[background-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  );

  const content = (
    <>
      <span className="inline-flex items-center gap-2">{children}</span>
      {arrow && (
        <Icon
          name="arrow-right"
          className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5"
        />
      )}
    </>
  );

  if (props.href !== undefined) {
    if (props.external) {
      return (
        <a
          href={props.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={props.onClick}
          className={classes}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={props.href} onClick={props.onClick} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      disabled={props.disabled}
      onClick={props.onClick}
      className={classes}
    >
      {content}
    </button>
  );
}
