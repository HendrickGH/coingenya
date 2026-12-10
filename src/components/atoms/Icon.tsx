import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { cx } from "@/lib/cx";

export type IconName =
  | "arrow-right"
  | "arrow-left"
  | "arrow-up"
  | "check"
  | "chevron-down"
  | "mail"
  | "map-pin"
  | "menu"
  | "whatsapp"
  | "phone"
  | "close";

interface IconProps {
  name: IconName;
  className?: string;
}

const ICONS = {
  "arrow-right": ArrowRight,
  "arrow-left": ArrowLeft,
  "arrow-up": ArrowUp,
  check: Check,
  "chevron-down": ChevronDown,
  mail: Mail,
  "map-pin": MapPin,
  menu: Menu,
  whatsapp: MessageCircle,
  phone: Phone,
  close: X,
} as const;

/**
 * Adaptador único de iconografía técnica sobre `lucide-react`.
 */
export function Icon({ name, className }: IconProps) {
  const Component = ICONS[name];
  return (
    <Component
      aria-hidden="true"
      strokeWidth={1.75}
      className={cx("h-4 w-4 shrink-0", className)}
    />
  );
}
