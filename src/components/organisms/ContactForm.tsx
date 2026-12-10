"use client";

import { useState, type FormEvent } from "react";
import { cx } from "@/lib/cx";
import { sendContactEmail } from "@/lib/email/emailjs";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { Text } from "@/components/atoms/Text";
import { FormField } from "@/components/molecules/FormField";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import type { DirectorContact } from "@/types/content";

interface ContactFormProps {
  eyebrow: string;
  heading: string;
  description: string;
  estimatorNotice: string;
  clientSegments: string[];
  serviceOptions: string[];
  timelineOptions: string[];
  whatsappNumber: string;
  coverage: string;
  directors?: DirectorContact[];
  tone?: SectionTone;
  compact?: boolean;
}

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

/**
 * Formulario placeholder de contacto y evaluación técnica conectado a EmailJS
 * con enlace dinámico prellenado hacia WhatsApp.
 */
export function ContactForm({
  eyebrow,
  heading,
  description,
  estimatorNotice,
  clientSegments,
  serviceOptions,
  timelineOptions,
  whatsappNumber,
  coverage,
  directors,
  tone = "bone",
  compact = false,
}: ContactFormProps) {
  const [segment, setSegment] = useState(clientSegments[0] ?? "");
  const [service, setService] = useState(serviceOptions[0] ?? "");
  const [timeline, setTimeline] = useState(timelineOptions[0] ?? "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");

  const whatsappText = [
    "Hola Coingenya, quiero solicitar evaluación para un proyecto.",
    segment ? `Perfil: ${segment}` : "",
    service ? `Especialidad: ${service}` : "",
    timeline ? `Plazo estimado: ${timeline}` : "",
    name ? `Nombre: ${name}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText)}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors = {};

    if (!name.trim()) nextErrors.name = "Ingresa tu nombre o cargo.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Ingresa un correo electrónico válido.";
    }
    if (!message.trim() || message.trim().length < 10) {
      nextErrors.message =
        "Describe brevemente ubicación, tipo de espacio o alcance.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("sending");
    setFeedback("");

    const result = await sendContactEmail({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      segment,
      service,
      timeline,
      message: message.trim(),
    });

    if (result.ok) {
      setStatus("sent");
      setFeedback(
        "Solicitud enviada correctamente. Un socio director responderá a la brevedad.",
      );
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } else {
      setStatus("error");
      setFeedback(result.message);
    }
  };

  return (
    <Section id="contacto" tone={tone}>
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Información directa */}
          <div className="space-y-6 lg:col-span-5">
            <SectionHeading
              eyebrow={eyebrow}
              heading={heading}
              body={description}
            />

            <div className="bg-canvas p-5 text-xs leading-relaxed text-ink-muted">
              <strong className="font-display uppercase tracking-[0.08em] text-brand-navy">
                Nota sobre cotización:
              </strong>{" "}
              {estimatorNotice}
            </div>

            {!compact && directors && directors.length > 0 ? (
              <div className="space-y-4 pt-2">
                <Text variant="label" className="text-brand-navy">
                  Atención Directa de Socios
                </Text>
                {directors.map((dir) => (
                  <div key={dir.email} className="bg-canvas p-5">
                    <Heading as="h3" size="sm">
                      {dir.name}
                    </Heading>
                    <p className="mt-0.5 text-xs text-ink-muted">{dir.role}</p>
                    <div className="mt-3 flex flex-col gap-1 text-xs tabular-nums text-ink">
                      <span>{dir.phone}</span>
                      <a
                        href={`mailto:${dir.email}`}
                        className="inline-flex items-center gap-1.5 text-brand-navy underline underline-offset-4"
                      >
                        <Icon name="mail" className="h-3.5 w-3.5" />
                        <span>{dir.email}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="flex items-start gap-2.5 text-xs text-ink-muted">
              <Icon name="map-pin" className="mt-0.5 h-4 w-4 text-brand-navy" />
              <span>{coverage}</span>
            </div>
          </div>

          {/* Formulario EmailJS */}
          <div className="bg-canvas p-6 sm:p-10 lg:col-span-7">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Selector de segmento */}
              {clientSegments.length > 0 ? (
                <div className="space-y-2.5">
                  <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                    Tipo de Cliente
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {clientSegments.map((item) => {
                      const active = segment === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setSegment(item)}
                          className={cx(
                            "min-h-[44px] px-4 py-2 text-xs font-medium transition-colors cursor-pointer",
                            active
                              ? "bg-brand-navy-soft font-semibold text-brand-navy"
                              : "bg-bone text-ink-muted hover:bg-bone-hover hover:text-ink",
                          )}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField
                  id="contact-name"
                  label="Nombre y Cargo"
                  required
                  error={errors.name}
                >
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Arq. Roberto Méndez"
                    className="min-h-[44px] w-full bg-bone px-4 py-3 text-sm text-ink placeholder:text-ink-muted/70"
                  />
                </FormField>

                <FormField
                  id="contact-email"
                  label="Correo Electrónico"
                  required
                  error={errors.email}
                >
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nombre@empresa.com"
                    className="min-h-[44px] w-full bg-bone px-4 py-3 text-sm text-ink placeholder:text-ink-muted/70"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField id="contact-phone" label="Teléfono / WhatsApp">
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+52 55 ..."
                    className="min-h-[44px] w-full bg-bone px-4 py-3 text-sm text-ink placeholder:text-ink-muted/70"
                  />
                </FormField>

                <FormField id="contact-service" label="Especialidad Requerida">
                  <select
                    id="contact-service"
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="min-h-[44px] w-full bg-bone px-4 py-3 text-sm text-ink"
                  >
                    {serviceOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              {!compact && timelineOptions.length > 0 ? (
                <div className="space-y-2.5">
                  <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                    Plazo Proyectado
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {timelineOptions.map((item) => {
                      const active = timeline === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTimeline(item)}
                          className={cx(
                            "min-h-[44px] px-4 py-2 text-xs font-medium transition-colors cursor-pointer",
                            active
                              ? "bg-brand-navy-soft font-semibold text-brand-navy"
                              : "bg-bone text-ink-muted hover:bg-bone-hover hover:text-ink",
                          )}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <FormField
                id="contact-message"
                label="Alcance y Ubicación del Proyecto"
                required
                error={errors.message}
              >
                <textarea
                  id="contact-message"
                  rows={compact ? 3 : 4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe ubicación, metros cuadrados aproximados y objetivo del proyecto..."
                  className="w-full bg-bone px-4 py-3 text-sm text-ink placeholder:text-ink-muted/70"
                />
              </FormField>

              {feedback ? (
                <div
                  role="status"
                  className={cx(
                    "p-4 text-xs font-medium",
                    status === "sent"
                      ? "bg-brand-navy-soft text-brand-navy"
                      : "bg-bone text-ink",
                  )}
                >
                  {feedback}
                </div>
              ) : null}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={status === "sending"}
                  arrow
                >
                  {status === "sending" ? "Enviando..." : "Enviar Solicitud"}
                </Button>

                <Button
                  href={whatsappUrl}
                  external
                  variant="secondary"
                  arrow
                >
                  Escribir por WhatsApp
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Container>
    </Section>
  );
}
