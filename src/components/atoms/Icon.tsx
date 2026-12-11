import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  Hammer,
  HardHat,
  HelpCircle,
  Home,
  Layers,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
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
  | "hammer"
  | "hard-hat"
  | "help-circle"
  | "home"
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
  hammer: Hammer,
  "hard-hat": HardHat,
  "help-circle": HelpCircle,
  home: Home,
  layers: Layers,
  mail: Mail,
  "map-pin": MapPin,
  menu: Menu,
  "paint-roller": PaintRoller,
  whatsapp: MessageCircle,
  phone: Phone,
  "rotate-ccw": RotateCcw,
  stethoscope: Stethoscope,
  store: Store,
  utensils: Utensils,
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
