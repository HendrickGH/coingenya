import emailjs from "@emailjs/browser";

export interface ContactSubmissionPayload {
  name: string;
  email: string;
  phone: string;
  segment: string;
  service: string;
  timeline: string;
  message: string;
}

export type EmailSendResult =
  | { ok: true }
  | { ok: false; reason: "missing_config" | "request_failed"; message: string };

/**
 * Helper compartido para invocar `@emailjs/browser` usando variables `NEXT_PUBLIC_EMAILJS_*`.
 */
async function dispatchEmailJS(
  templateId: string | undefined,
  templateParams: Record<string, string>,
): Promise<EmailSendResult> {
  const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID?.trim();
  const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY?.trim();
  const resolvedTemplateId = templateId?.trim();

  if (!serviceId || !resolvedTemplateId || !publicKey) {
    return {
      ok: false,
      reason: "missing_config",
      message:
        "El servicio de envío por correo aún no está configurado en este entorno. Usa el botón de WhatsApp directo para continuar.",
    };
  }

  try {
    await emailjs.send(serviceId, resolvedTemplateId, templateParams, {
      publicKey,
    });

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      reason: "request_failed",
      message:
        error instanceof Error
          ? error.message
          : "No fue posible enviar la solicitud en este momento.",
    };
  }
}

/**
 * Envía una solicitud de proyecto usando `@emailjs/browser`.
 * Lee variables `NEXT_PUBLIC_EMAILJS_*` inyectadas en build time.
 */
export async function sendContactEmail(
  payload: ContactSubmissionPayload,
): Promise<EmailSendResult> {
  return dispatchEmailJS(process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID, {
    from_name: payload.name,
    reply_to: payload.email,
    phone: payload.phone,
    client_segment: payload.segment,
    service_interest: payload.service,
    timeline: payload.timeline,
    message: payload.message,
  });
}

/**
 * Envía el payload parametrizado del Cotizador Dinámico por EmailJS sin bloquear el resultado en pantalla.
 */
export async function sendEstimatorEmail(
  templateParams: Record<string, string>,
): Promise<EmailSendResult> {
  const templateId =
    process.env.NEXT_PUBLIC_EMAILJS_ESTIMATOR_TEMPLATE_ID ||
    process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
  return dispatchEmailJS(templateId, templateParams);
}
