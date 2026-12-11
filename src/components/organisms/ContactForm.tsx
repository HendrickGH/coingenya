"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useAnimate,
  useReducedMotion,
} from "motion/react";
import { cx } from "@/lib/cx";
import { sendContactEmail } from "@/lib/email/emailjs";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { AnimatedCheck } from "@/components/atoms/AnimatedCheck";
import { Button } from "@/components/atoms/Button";
import { Container } from "@/components/atoms/Container";
import { Heading } from "@/components/atoms/Heading";
import { Icon } from "@/components/atoms/Icon";
import { Reveal } from "@/components/atoms/Reveal";
import { Section, type SectionTone } from "@/components/atoms/Section";
import { StaggerGroup, StaggerItem } from "@/components/atoms/StaggerGrid";
import { Text } from "@/components/atoms/Text";
import { FormField } from "@/components/molecules/FormField";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ARCHITECTURAL_EASE, TACTILE_SPRING } from "@/lib/motion/presets";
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
  embedded?: boolean;
  onSwitchToEstimator?: () => void;
}

const TENURE_CHIPS = [
  "Ya cuento con inmueble / terreno",
  "Por escriturar o arrendar",
  "Solo evaluando viabilidad",
] as const;

const NEXT_STEPS_LIST = [
  "Revisamos viabilidad técnica y normativa en menos de 24 h hábiles.",
  "Agendamos sesión de 20 min con dirección de ingeniería o arquitectura.",
  "Entregamos ruta preliminar de tiempos, alcance e inversión.",
] as const;

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

/**
 * Formulario placeholder de contacto y evaluación técnica con chips `layoutId`,
 * validación accesible (`aria-invalid` / `aria-describedby`), protección honeypot
 * anti-spam y alerta `Shake / Wiggle` al fallar validación.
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
  embedded = false,
  onSwitchToEstimator,
}: ContactFormProps) {
  const formUid = useId();
  const prefersReducedMotion = useReducedMotion();
  const [formScope, animateForm] = useAnimate();
  const [segment, setSegment] = useState(clientSegments[0] ?? "");
  const [tenure, setTenure] = useState<string>(TENURE_CHIPS[0]);
  const [service, setService] = useState(serviceOptions[0] ?? "");
  const [timeline, setTimeline] = useState(timelineOptions[0] ?? "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");
  const inCooldownRef = useRef(false);
  const cooldownTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
      }
    };
  }, []);

  const nameId = `${formUid}-name`;
  const emailId = `${formUid}-email`;
  const phoneId = `${formUid}-phone`;
  const serviceId = `${formUid}-service`;
  const messageId = `${formUid}-message`;
  const honeypotId = `${formUid}-website`;

  const whatsappText = [
    "Hola Coingenya, quiero solicitar evaluación para un proyecto.",
    segment ? `Perfil: ${segment}` : "",
    service ? `Especialidad: ${service}` : "",
    timeline ? `Plazo estimado: ${timeline}` : "",
    name ? `Nombre: ${name}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const whatsappUrl = buildWhatsAppUrl(whatsappNumber, whatsappText);

  const clearFieldError = (field: keyof FieldErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    if (status === "error" || status === "sent") {
      setStatus("idle");
      setFeedback("");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (honeypot.trim().length > 0) {
      setStatus("sent");
      setFeedback(
        "Solicitud enviada correctamente. Un socio director responderá a la brevedad.",
      );
      return;
    }

    if (inCooldownRef.current) {
      setFeedback(
        "Tu solicitud anterior fue recibida recientemente. Espera unos segundos antes de enviar otra.",
      );
      return;
    }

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
    if (Object.keys(nextErrors).length > 0) {
      if (!prefersReducedMotion && formScope.current) {
        animateForm(
          formScope.current,
          { x: [0, -10, 9, -6, 4, 0] },
          { duration: 0.42, ease: "easeInOut" },
        );
      }
      return;
    }

    setStatus("sending");
    setFeedback("");

    const result = await sendContactEmail({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      segment: `${segment} · ${tenure}`,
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
      inCooldownRef.current = true;
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
      }
      cooldownTimerRef.current = window.setTimeout(() => {
        inCooldownRef.current = false;
      }, 15000);
    } else {
      setStatus("error");
      setFeedback(result.message);
    }
  };

  const innerGrid = (
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Información directa */}
          <div className="space-y-6 lg:col-span-5">
            <SectionHeading
              eyebrow={eyebrow}
              heading={heading}
              body={description}
            />

            <Reveal variant="blur-up" delay={0.08}>
              <div className="border-l-2 border-brand-bronze bg-canvas p-5 text-sm leading-relaxed text-ink-muted">
                <strong className="font-display text-xs uppercase tracking-[0.12em] text-brand-navy">
                  Nota sobre cotización:
                </strong>{" "}
                {estimatorNotice}
              </div>
            </Reveal>

            <div className="border border-bone-line bg-canvas p-5 space-y-3">
              <span className="block font-display text-xs font-semibold uppercase tracking-[0.12em] text-brand-navy">
                Qué pasa después de enviar
              </span>
              <ol className="space-y-2 text-xs leading-relaxed text-ink-muted">
                {NEXT_STEPS_LIST.map((step, i) => (
                  <li key={step} className="flex gap-2.5">
                    <span className="font-display font-semibold text-brand-bronze tabular-nums">
                      0{i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {onSwitchToEstimator ? (
              <div>
                <button
                  type="button"
                  onClick={onSwitchToEstimator}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-brand-navy px-4 py-2 font-display text-xs font-medium uppercase tracking-[0.12em] text-brand-navy transition-colors hover:bg-brand-navy hover:text-canvas"
                >
                  <Icon name="calculator" className="h-4 w-4" />
                  Abrir cotizador rápido (5 pasos)
                </button>
              </div>
            ) : null}

            {!compact && directors && directors.length > 0 ? (
              <StaggerGroup stagger={0.08} className="space-y-4 pt-2">
                <StaggerItem>
                  <Text variant="label" className="text-brand-navy">
                    Atención Directa de Socios
                  </Text>
                </StaggerItem>
                {directors.map((dir, idx) => (
                  <StaggerItem key={`${dir.email}-${idx}`} variant="pop">
                    <div className="border border-bone-line bg-canvas p-5">
                      <Heading as="h3" size="sm">
                        {dir.name}
                      </Heading>
                      <p className="mt-1 text-sm text-ink-muted">
                        {dir.role}
                      </p>
                      <div className="mt-3 flex flex-col gap-1.5 text-sm tabular-nums text-ink">
                        <span className="flex flex-wrap gap-x-3 gap-y-0.5">
                          {dir.phone
                            .split("·")
                            .map((part) => part.trim())
                            .filter(Boolean)
                            .map((phonePart, pIdx) => (
                              <span key={`${phonePart}-${pIdx}`} className="whitespace-nowrap">
                                {phonePart}
                              </span>
                            ))}
                        </span>
                        <a
                          href={`mailto:${dir.email}`}
                          className="inline-flex items-center gap-1.5 text-brand-navy underline underline-offset-4"
                        >
                          <Icon name="mail" className="h-3.5 w-3.5" />
                          <span>{dir.email}</span>
                        </a>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            ) : null}

            <Reveal variant="fade" delay={0.14}>
              <div className="flex items-start gap-2.5 text-sm text-ink-muted">
                <Icon
                  name="map-pin"
                  className="mt-0.5 h-4 w-4 text-brand-bronze"
                />
                <span>{coverage}</span>
              </div>
            </Reveal>
          </div>

          {/* Formulario EmailJS con Shake/Wiggle */}
          <Reveal variant="blur-up" delay={0.1} className="lg:col-span-7">
            <div className="border border-bone-line bg-canvas p-6 sm:p-10">
              <form
                ref={formScope}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6"
              >
                {/* Campo honeypot anti-spam oculto para usuarios reales */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor={honeypotId}>Sitio web</label>
                  <input
                    id={honeypotId}
                    type="text"
                    name="company_website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {/* Selector de segmento */}
                {clientSegments.length > 0 ? (
                  <div className="space-y-2.5">
                    <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                      Tipo de Cliente
                    </span>
                    <LayoutGroup id={`contact-segments-${formUid}`}>
                      <div className="flex flex-wrap gap-2">
                        {clientSegments.map((item, idx) => {
                          const active = segment === item;
                          return (
                            <motion.button
                              key={`${item}-${idx}`}
                              type="button"
                              onClick={() => setSegment(item)}
                              whileTap={
                                prefersReducedMotion
                                  ? undefined
                                  : { scale: 0.95 }
                              }
                              className={cx(
                                "relative min-h-[44px] px-3.5 py-2 font-display text-xs font-medium tracking-[0.02em] transition-colors cursor-pointer",
                                active
                                  ? "font-semibold text-brand-navy"
                                  : "bg-bone text-ink-muted hover:bg-bone-hover hover:text-ink",
                              )}
                            >
                              {active ? (
                                <motion.span
                                  layoutId={`contact-segment-active-${formUid}`}
                                  transition={TACTILE_SPRING}
                                  aria-hidden="true"
                                  className="absolute inset-0 bg-brand-navy-soft"
                                />
                              ) : null}
                              <span className="relative z-10">{item}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </LayoutGroup>
                  </div>
                ) : null}

                <FormField
                  id={nameId}
                  label="Nombre y Cargo"
                  required
                  error={errors.name}
                >
                  <input
                    id={nameId}
                    type="text"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name) || undefined}
                    aria-describedby={
                      errors.name ? `${nameId}-error` : undefined
                    }
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFieldError("name");
                    }}
                    placeholder="Ej. Arq. Roberto Méndez"
                    className="min-h-[44px] w-full bg-bone px-4 py-3 text-base sm:text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:bg-bone-hover/60"
                  />
                </FormField>

                {/* Situación del inmueble */}
                <div className="space-y-2.5">
                  <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                    Estatus del Predio / Inmueble
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {TENURE_CHIPS.map((item) => {
                      const active = tenure === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTenure(item)}
                          className={cx(
                            "min-h-[44px] cursor-pointer px-3.5 py-2 font-display text-xs font-medium transition-colors",
                            active
                              ? "border border-brand-navy bg-brand-navy text-canvas"
                              : "border border-bone-line bg-bone text-ink-muted hover:text-ink",
                          )}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <FormField
                    id={emailId}
                    label="Correo Electrónico"
                    required
                    error={errors.email}
                  >
                    <input
                      id={emailId}
                      type="email"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email) || undefined}
                      aria-describedby={
                        errors.email ? `${emailId}-error` : undefined
                      }
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError("email");
                      }}
                      placeholder="nombre@empresa.com"
                      className="min-h-[44px] w-full bg-bone px-4 py-3 text-base sm:text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:bg-bone-hover/60"
                    />
                  </FormField>

                  <FormField id={phoneId} label="Teléfono / WhatsApp">
                    <input
                      id={phoneId}
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+52 55 ..."
                      className="min-h-[44px] w-full bg-bone px-4 py-3 text-base sm:text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:bg-bone-hover/60"
                    />
                  </FormField>
                </div>

                <FormField id={serviceId} label="Especialidad Requerida">
                  <div className="relative">
                    <select
                      id={serviceId}
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="min-h-[44px] w-full appearance-none bg-bone py-3 pr-10 pl-4 text-base sm:text-sm text-ink transition-colors focus:bg-bone-hover/60"
                    >
                      {serviceOptions.map((opt, idx) => (
                        <option key={`${opt}-${idx}`} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <Icon
                      name="chevron-down"
                      className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    />
                  </div>
                </FormField>

                {!compact && timelineOptions.length > 0 ? (
                  <div className="space-y-2.5">
                    <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                      Plazo Proyectado
                    </span>
                    <LayoutGroup id={`contact-timelines-${formUid}`}>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {timelineOptions.map((item, idx) => {
                          const active = timeline === item;
                          return (
                            <motion.button
                              key={`${item}-${idx}`}
                              type="button"
                              onClick={() => setTimeline(item)}
                              whileTap={
                                prefersReducedMotion
                                  ? undefined
                                  : { scale: 0.95 }
                              }
                              className={cx(
                                "relative min-h-[44px] px-4 py-2 text-left font-display text-xs uppercase tracking-[0.08em] transition-colors cursor-pointer",
                                active
                                  ? "font-semibold text-brand-navy"
                                  : "bg-bone text-ink-muted hover:bg-bone-hover hover:text-ink",
                              )}
                            >
                              {active ? (
                                <motion.span
                                  layoutId={`contact-timeline-active-${formUid}`}
                                  transition={TACTILE_SPRING}
                                  aria-hidden="true"
                                  className="absolute inset-0 bg-brand-navy-soft"
                                />
                              ) : null}
                              <span className="relative z-10">{item}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </LayoutGroup>
                  </div>
                ) : null}

                <FormField
                  id={messageId}
                  label="Alcance y Ubicación del Proyecto"
                  required
                  error={errors.message}
                >
                  <textarea
                    id={messageId}
                    rows={compact ? 3 : 4}
                    aria-invalid={Boolean(errors.message) || undefined}
                    aria-describedby={
                      errors.message ? `${messageId}-error` : undefined
                    }
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      clearFieldError("message");
                    }}
                    placeholder="Describe ubicación, metros cuadrados aproximados y objetivo del proyecto..."
                    className="w-full bg-bone px-4 py-3 text-base sm:text-sm text-ink placeholder:text-ink-muted/70 transition-colors focus:bg-bone-hover/60"
                  />
                </FormField>

                <AnimatePresence>
                  {feedback ? (
                    <motion.div
                      role="status"
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, y: 8, scale: 0.98 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        prefersReducedMotion
                          ? undefined
                          : { opacity: 0, y: -6 }
                      }
                      transition={{ duration: 0.25, ease: ARCHITECTURAL_EASE }}
                      className={cx(
                        "flex items-center gap-2.5 p-4 text-sm font-medium",
                        status === "sent"
                          ? "bg-brand-navy-soft text-brand-navy"
                          : "bg-bone text-ink",
                      )}
                    >
                      {status === "sent" ? <AnimatedCheck /> : null}
                      <span>{feedback}</span>
                    </motion.div>
                  ) : null}
                </AnimatePresence>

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

                <p className="text-xs text-ink-muted">
                  Tus datos son confidenciales; nunca compartimos tu contacto con terceros.
                </p>
              </form>
            </div>
          </Reveal>
        </div>
  );

  if (embedded) {
    return innerGrid;
  }

  return (
    <Section id="contacto" tone={tone} className="overflow-x-clip">
      <Container>{innerGrid}</Container>
    </Section>
  );
}
