/**
 * Utilidades de normalización para enlaces `wa.me` y redes sociales
 * alimentados desde el CMS.
 */

export function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function buildWhatsAppUrl(phone: string, text?: string): string {
  const digits = sanitizePhoneDigits(phone);
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function normalizeHandle(handle: string): string {
  return handle.trim().replace(/^@+/, "");
}
