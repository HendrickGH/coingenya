import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  Download,
  Hammer,
  HardHat,
  HelpCircle,
  Home,
  Layers,
  Mail,
  MapPin,
  Menu,
  PaintRoller,
  Phone,
  RotateCcw,
  Stethoscope,
  Store,
  Utensils,
  X,
} from "lucide-react";
import { cx } from "@/lib/cx";

export type IconName =
  | "arrow-right"
  | "arrow-left"
  | "arrow-up"
  | "building-2"
  | "calculator"
  | "check"
  | "chevron-down"
  | "download"
  | "hammer"
  | "hard-hat"
  | "help-circle"
  | "home"
  | "instagram"
  | "layers"
  | "mail"
  | "map-pin"
  | "menu"
  | "paint-roller"
  | "whatsapp"
  | "phone"
  | "rotate-ccw"
  | "stethoscope"
  | "store"
  | "tiktok"
  | "utensils"
  | "close";

interface IconProps {
  name: IconName;
  className?: string;
}

const ICONS = {
  "arrow-right": ArrowRight,
  "arrow-left": ArrowLeft,
  "arrow-up": ArrowUp,
  "building-2": Building2,
  calculator: Calculator,
  check: Check,
  "chevron-down": ChevronDown,
  download: Download,
  hammer: Hammer,
  "hard-hat": HardHat,
  "help-circle": HelpCircle,
  home: Home,
  layers: Layers,
  mail: Mail,
  "map-pin": MapPin,
  menu: Menu,
  "paint-roller": PaintRoller,
  phone: Phone,
  "rotate-ccw": RotateCcw,
  stethoscope: Stethoscope,
  store: Store,
  utensils: Utensils,
  close: X,
} as const;

/**
 * Adaptador único de iconografía técnica sobre `lucide-react` y SVG oficial de WhatsApp.
 */
export function Icon({ name, className }: IconProps) {
  if (name === "whatsapp") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        className={cx("h-4 w-4 shrink-0", className)}
      >
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .11 5.36.11 11.95c0 2.1.55 4.16 1.6 5.97L0 24l6.24-1.64a11.9 11.9 0 0 0 5.82 1.49h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.42ZM12.06 21.84h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.22-3.7.97.99-3.61-.24-.37a9.87 9.87 0 0 1-1.52-5.28c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.84 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.08 4.5.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
      </svg>
    );
  }

  if (name === "instagram") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cx("h-4 w-4 shrink-0", className)}
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    );
  }

  if (name === "tiktok") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        className={cx("h-4 w-4 shrink-0", className)}
      >
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
      </svg>
    );
  }

  const Component = ICONS[name];
  return (
    <Component
      aria-hidden="true"
      strokeWidth={1.75}
      className={cx("h-4 w-4 shrink-0", className)}
    />
  );
}
