import { Icon } from "@/components/atoms/Icon";

interface WhatsAppFloatProps {
  phoneNumber: string;
  defaultMessage: string;
}

/**
 * Disparador flotante de WhatsApp. Única excepción circular permitida en la UI.
 */
export function WhatsAppFloat({
  phoneNumber,
  defaultMessage,
}: WhatsAppFloatProps) {
  const href = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir a Coingenya por WhatsApp"
      className="fixed right-5 bottom-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full! bg-brand-navy text-white transition-transform duration-200 hover:scale-105 hover:bg-ink active:scale-95"
    >
      <Icon name="whatsapp" className="h-6 w-6" />
    </a>
  );
}
