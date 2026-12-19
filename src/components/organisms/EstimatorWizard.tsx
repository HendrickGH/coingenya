"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { Text } from "@/components/atoms/Text";
import { cx } from "@/lib/cx";
import { sendEstimatorEmail } from "@/lib/email/emailjs";
import { ARCHITECTURAL_EASE } from "@/lib/motion/presets";
import {
  ACCESS_LOGISTICS_OPTIONS,
  BUDGET_STATUS_OPTIONS,
  COINGENYA_CONFIG,
  DESIGN_PHASE_ORDER,
  FINISH_GRADE_OPTIONS,
  GEOTECH_ZONE_LABELS,
  INITIAL_QUOTE_STATE,
  PERCENTAGE_EXTRA_ORDER,
  PLANS_STATUS_OPTIONS,
  SECTOR_OPTIONS,
  SITE_CONDITION_OPTIONS,
  TENURE_OPTIONS,
  TIMELINE_OPTIONS,
  URGENCY_OPTIONS,
  getDefaultVariantForSubtype,
  getFinishGradeLabel,
  getFirstSubtypeForSector,
  isDesignPhaseId,
  resolveBasePricing,
} from "@/lib/estimator/config";
import {
  buildEmailJSPayload,
  calculateEstimate,
  formatCurrencyMXN,
  validateStep,
} from "@/lib/estimator/engine";
import { downloadQuotePdf } from "@/lib/estimator/pdf";
import type {
  EstimateOutput,
  EstimatorStep,
  ExtraServiceId,
  ProjectSubtypeId,
  QuoteFormState,
  QuotePdfBrandInfo,
} from "@/lib/estimator/types";

interface EstimatorWizardProps {
  whatsappNumber: string;
  estimatorNotice?: string;
  brandInfo?: QuotePdfBrandInfo;
  mode?: "modal" | "embedded";
  onSwitchToDirect?: () => void;
}

const STEP_META: Array<{ step: EstimatorStep; label: string }> = [
  { step: 1, label: "Obra" },
  { step: 2, label: "Ubicación y m²" },
  { step: 3, label: "Condición" },
  { step: 4, label: "Alcance" },
  { step: 5, label: "Resultado" },
];

const AREA_PRESETS = [120, 240, 450, 1000] as const;

const INPUT_CLASS =
  "min-h-[44px] w-full border border-bone-line bg-canvas px-4 py-2.5 text-base sm:text-sm text-ink placeholder:text-ink-muted/70 transition-colors hover:border-brand-navy/40 focus:border-brand-navy focus:outline-none";

/**
 * Contenedor con altura animada por `ResizeObserver` para evitar saltos bruscos
 * al alternar subtipos con distinto número de modalidades en el Paso 1.
 */
function SmoothHeightPanel({
  active,
  reducedMotion,
  children,
}: {
  active: boolean;
  reducedMotion: boolean;
  children: React.ReactNode;
}) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const node = innerRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.borderBoxSize?.[0]?.blockSize ?? node.offsetHeight;
      setHeight(next);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      initial={false}
      animate={{ height: active ? height : 0, opacity: active ? 1 : 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.24,
        ease: ARCHITECTURAL_EASE,
      }}
      className="overflow-hidden"
      aria-hidden={!active}
    >
      <div ref={innerRef} className="pt-1">
        {children}
      </div>
    </motion.div>
  );
}

/**
 * Cotizador Paramétrico de Obra Coingenya (5 pasos).
 * Reutilizable en modal de cabecera, landing page y `/contacto`.
 */
export function EstimatorWizard({
  whatsappNumber,
  estimatorNotice,
  brandInfo,
  mode = "embedded",
  onSwitchToDirect,
}: EstimatorWizardProps) {
  const uid = useId();
  const prefersReducedMotion = useReducedMotion();
  const [state, setState] = useState<QuoteFormState>(INITIAL_QUOTE_STATE);
  const [errors, setErrors] = useState<string[]>([]);
  const [result, setResult] = useState<EstimateOutput | null>(null);
  const [emailStatus, setEmailStatus] = useState<"idle" | "sent" | "skipped">(
    "idle",
  );
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const subtypeCfg = COINGENYA_CONFIG.subtypes[state.subtype];
  const usesGrades = subtypeCfg.pricingMode === "grades";
  const activeEngineeringGrade = usesGrades
    ? state.finishGrade
    : state.engineeringGrade;
  const hasSelectedDesignPhase = state.extras.some(isDesignPhaseId);

  const filteredSubtypes = useMemo(
    () =>
      Object.values(COINGENYA_CONFIG.subtypes).filter(
        (item) => item.sector === state.sector,
      ),
    [state.sector],
  );

  const resolvedPricing = useMemo(
    () => resolveBasePricing(state),
    [state],
  );

  const updateField = <K extends keyof QuoteFormState>(
    key: K,
    value: QuoteFormState[K],
  ) => {
    setErrors([]);
    setState((prev) => ({ ...prev, [key]: value }));
  };

  const handleSectorChange = (sector: QuoteFormState["sector"]) => {
    const nextSubtype = getFirstSubtypeForSector(sector);
    setErrors([]);
    setState((prev) => ({
      ...prev,
      sector,
      subtype: nextSubtype,
      subtypeVariant: getDefaultVariantForSubtype(nextSubtype),
    }));
  };

  const handleSubtypeChange = (subtype: ProjectSubtypeId) => {
    setErrors([]);
    setState((prev) => ({
      ...prev,
      subtype,
      subtypeVariant: getDefaultVariantForSubtype(subtype),
    }));
  };

  const toggleExtra = (id: ExtraServiceId) => {
    setErrors([]);
    setState((prev) => {
      const exists = prev.extras.includes(id);
      return {
        ...prev,
        extras: exists
          ? prev.extras.filter((item) => item !== id)
          : [...prev.extras, id],
      };
    });
  };

  const handleNext = () => {
    const validation = validateStep(state.currentStep, state);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors([]);
    setState((prev) => ({
      ...prev,
      currentStep: Math.min(5, prev.currentStep + 1) as EstimatorStep,
    }));
  };

  const handlePrev = () => {
    setErrors([]);
    setState((prev) => ({
      ...prev,
      currentStep: Math.max(1, prev.currentStep - 1) as EstimatorStep,
    }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state.currentStep !== 5) return;
    const validation = validateStep(5, state);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors([]);
    const estimate = calculateEstimate(state, whatsappNumber);
    setResult(estimate);

    const payload = buildEmailJSPayload(state, estimate);
    void sendEstimatorEmail(payload).then((res) => {
      setEmailStatus(res.ok ? "sent" : "skipped");
    });
  };

  const handleReset = () => {
    setResult(null);
    setErrors([]);
    setEmailStatus("idle");
    setPdfError(null);
    setState(INITIAL_QUOTE_STATE);
  };

  const handleDownloadPdf = async () => {
    if (!result || isGeneratingPdf) return;
    setPdfError(null);
    setIsGeneratingPdf(true);
    try {
      await downloadQuotePdf(state, result, {
        brand: brandInfo,
        estimatorNotice,
      });
    } catch {
      setPdfError(
        "No fue posible generar el PDF en este momento. Intenta nuevamente.",
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const shellClass =
    mode === "modal"
      ? "bg-canvas"
      : "border border-bone-line bg-canvas p-6 sm:p-8 lg:p-10";

  const hasLocationAdjustment =
    result &&
    (result.detectedZone === "EDOMEX_CONURBADO" ||
      result.breakdown.geotechAdjustment > 0);

  return (
    <div className={shellClass} id={`estimator-${uid}`}>
      {/* Header de progreso */}
      <div className="space-y-4 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon name="calculator" className="h-4 w-4 text-brand-bronze" />
            <span className="font-display text-xs font-medium uppercase tracking-[0.14em] text-brand-navy">
              Cotizador Paramétrico ZMVM · Beta
            </span>
          </div>
          {result ? (
            <span className="font-display text-xs uppercase tracking-[0.12em] text-brand-bronze">
              Estimación generada
            </span>
          ) : null}
        </div>

        <ol className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {STEP_META.map((item) => {
            const active = result ? true : item.step <= state.currentStep;
            const current = !result && item.step === state.currentStep;
            return (
              <li
                key={item.step}
                className={cx(
                  "flex items-center gap-1.5 border-t-2 pt-2 text-xs transition-colors",
                  current
                    ? "border-brand-navy font-semibold text-brand-navy"
                    : active
                      ? "border-brand-bronze text-ink"
                      : "border-transparent text-ink-muted",
                )}
              >
                <span className="font-display tabular-nums">{item.step}.</span>
                <span className="hidden truncate sm:inline">{item.label}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {result ? (
        <div className="space-y-5 pt-5" data-testid="estimator-result">
          <div className="border border-brand-navy/20 bg-brand-navy p-5 text-canvas sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-xs uppercase tracking-[0.16em] text-brand-champagne">
                Inversión Paramétrica Referencial
              </span>
              <span className="border border-canvas/20 px-2.5 py-1 font-display text-xs uppercase tracking-[0.12em] text-brand-champagne">
                Rango −15% / +15% · Con IVA
              </span>
            </div>

            <div
              className="mt-4 font-display text-3xl font-medium tracking-tight tabular-nums sm:text-4xl"
              data-result-range
            >
              {formatCurrencyMXN(result.rangeMin)} –{" "}
              {formatCurrencyMXN(result.rangeMax)} MXN
            </div>

            <p className="mt-2 text-xs text-canvas/80 tabular-nums">
              Equivalente sin IVA:{" "}
              {formatCurrencyMXN(result.rangeMinSinIva)} –{" "}
              {formatCurrencyMXN(result.rangeMaxSinIva)} MXN
            </p>

            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t border-canvas/15 pt-4 text-sm text-canvas/85">
              <span>
                Plazo estimado:{" "}
                <strong
                  className="font-medium text-canvas tabular-nums"
                  data-result-weeks
                >
                  {result.estimatedWeeks} semanas
                </strong>
              </span>
              <span>
                Ubicación:{" "}
                <strong className="font-medium text-canvas">
                  {result.municipalityLabel}
                </strong>
              </span>
              <span>
                Zona:{" "}
                <strong className="font-medium text-brand-champagne">
                  {GEOTECH_ZONE_LABELS[result.detectedZone]}
                </strong>
              </span>
            </div>
          </div>

          {/* Desglose técnico */}
          <div className="space-y-3">
            <Text variant="label" className="text-brand-navy">
              Desglose Paramétrico Preliminar
            </Text>
            <dl className="divide-y divide-bone-line border border-bone-line bg-bone/50 text-sm">
              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="text-ink-muted">
                  Construcción base ({state.areaM2} m² ×{" "}
                  <span className="tabular-nums">
                    {formatCurrencyMXN(result.appliedUnitRateM2)}/m²
                  </span>
                  )
                </dt>
                <dd className="shrink-0 font-medium text-ink tabular-nums">
                  {formatCurrencyMXN(result.breakdown.baseConstruction)}
                </dd>
              </div>

              {hasLocationAdjustment ? (
                result.detectedZone === "EDOMEX_CONURBADO" ? (
                  <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                    <dt className="text-ink-muted">
                      Ajuste regional Edomex (+1% general)
                    </dt>
                    <dd className="shrink-0 font-medium text-ink tabular-nums">
                      {formatCurrencyMXN(result.breakdown.edomexAdjustment)}
                    </dd>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                    <dt className="text-ink-muted">
                      Ajuste geotécnico CDMX (peso estructural{" "}
                      <span className="tabular-nums">
                        {Math.round(result.structuralWeightApplied * 100)}%
                      </span>
                      )
                    </dt>
                    <dd className="shrink-0 font-medium text-ink tabular-nums">
                      {formatCurrencyMXN(result.breakdown.geotechAdjustment)}
                    </dd>
                  </div>
                )
              ) : null}

              <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="text-ink-muted">
                  {result.hasSiteDifficultyCap
                    ? "Sitio (+8% único) y logística"
                    : "Logística de acceso"}
                </dt>
                <dd className="shrink-0 font-medium text-ink tabular-nums">
                  {formatCurrencyMXN(
                    result.breakdown.siteAndLogisticsAdjustment,
                  )}
                </dd>
              </div>

              {result.breakdown.designPhasesTotal > 0 ? (
                <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <dt className="text-ink-muted">
                    Diseño e ingenierías (
                    {result.effectiveEngineeringGrade
                      ? getFinishGradeLabel(result.effectiveEngineeringGrade)
                      : ""}
                    )
                  </dt>
                  <dd className="shrink-0 font-medium text-ink tabular-nums">
                    {formatCurrencyMXN(result.breakdown.designPhasesTotal)}
                  </dd>
                </div>
              ) : null}

              {result.breakdown.percentageExtrasTotal > 0 ? (
                <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <dt className="text-ink-muted">
                    Permisos, DRO e instalaciones especiales
                  </dt>
                  <dd className="shrink-0 font-medium text-ink tabular-nums">
                    {formatCurrencyMXN(result.breakdown.percentageExtrasTotal)}
                  </dd>
                </div>
              ) : null}

              {state.urgency === "fast_track" ? (
                <div className="flex items-center justify-between gap-4 px-4 py-2.5">
                  <dt className="text-ink-muted">
                    Fast-Track (−20% en plazo · 0% recargo)
                  </dt>
                  <dd className="shrink-0 font-medium text-ink tabular-nums">
                    {formatCurrencyMXN(result.breakdown.urgencyAdjustment)}
                  </dd>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-4 bg-canvas px-4 py-2.5">
                <dt className="text-ink">Subtotal sin IVA</dt>
                <dd className="shrink-0 font-medium text-ink tabular-nums">
                  {formatCurrencyMXN(result.subtotalBeforeIva)} MXN
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4 bg-canvas px-4 py-2.5">
                <dt className="text-ink-muted">IVA (16%)</dt>
                <dd className="shrink-0 font-medium text-ink tabular-nums">
                  {formatCurrencyMXN(result.ivaAmount)} MXN
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4 bg-bone px-4 py-3 font-medium">
                <dt className="text-brand-navy">
                  Total estimado con IVA (punto medio)
                </dt>
                <dd className="shrink-0 text-brand-navy tabular-nums">
                  {formatCurrencyMXN(result.totalWithIva)} MXN
                </dd>
              </div>
            </dl>
          </div>

          {result.ivaExemptionNote ? (
            <div className="border-l-2 border-brand-navy bg-brand-navy-soft/45 p-4 text-xs leading-relaxed text-ink">
              {result.ivaExemptionNote}
            </div>
          ) : null}

          {result.scopeDisclaimer ? (
            <div className="border-l-2 border-brand-bronze bg-bone p-4 text-xs leading-relaxed text-ink">
              <strong className="font-display uppercase tracking-[0.1em] text-brand-navy">
                Alcance de la tarifa:
              </strong>{" "}
              {result.scopeDisclaimer}
            </div>
          ) : null}

          {/* Nota transparente Beta */}
          <div className="border-l-2 border-brand-bronze bg-bone p-4 text-sm leading-relaxed text-ink-muted">
            <strong className="font-display text-xs uppercase tracking-[0.12em] text-brand-navy">
              Alcance preliminar (Versión Beta):
            </strong>{" "}
            {estimatorNotice ??
              "Este cálculo sirve como filtro inicial de viabilidad e inversión (−15% / +15% + 16% IVA); el presupuesto cerrado se emite tras visita técnica, levantamiento y revisión estructural en oficina."}
            {emailStatus === "sent" ? (
              <span className="mt-2 block text-xs font-medium text-brand-navy">
                Copia registrada para revisión de dirección técnica.
              </span>
            ) : null}
          </div>

          {pdfError ? (
            <div
              role="alert"
              className="border border-red-800/30 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {pdfError}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button href={result.whatsappUrl} external variant="primary">
              <Icon name="whatsapp" className="h-4 w-4" />
              Solicitar revisión técnica por WhatsApp
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={isGeneratingPdf}
              onClick={handleDownloadPdf}
              className="border border-brand-navy/25"
            >
              <Icon name="download" className="h-4 w-4" />
              {isGeneratingPdf
                ? "Generando PDF..."
                : "Descargar cotización (PDF)"}
            </Button>
            <Button type="button" variant="secondary" onClick={handleReset}>
              <Icon name="rotate-ccw" className="h-4 w-4" />
              Nueva cotización
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="pt-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={state.currentStep}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.2,
                ease: "easeOut",
              }}
              className="space-y-6"
            >
              {state.currentStep === 1 ? (
                <fieldset className="space-y-6">
                  <legend className="font-display text-lg font-medium text-ink">
                    1. Selecciona el sector y tipo de intervención
                  </legend>

                  <div
                    className="grid grid-cols-1 gap-2 sm:grid-cols-3"
                    role="radiogroup"
                    aria-label="Sector de construcción"
                  >
                    {SECTOR_OPTIONS.map((item) => {
                      const active = state.sector === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleSectorChange(item.id)}
                          className={cx(
                            "flex min-h-[48px] cursor-pointer items-center gap-3 border px-4 py-3 text-left text-sm font-medium transition-colors",
                            active
                              ? "border-brand-navy bg-brand-navy text-canvas"
                              : "border-bone-line bg-bone text-ink hover:border-brand-navy/40",
                          )}
                        >
                          <Icon name={item.icon} className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                    role="radiogroup"
                    aria-label="Tipo específico de obra"
                  >
                    {filteredSubtypes.map((sub) => {
                      const active = state.subtype === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleSubtypeChange(sub.id)}
                          className={cx(
                            "flex min-h-[84px] cursor-pointer items-start gap-3 border p-4 text-left transition-colors",
                            active
                              ? "border-brand-navy bg-brand-navy-soft/45"
                              : "border-bone-line bg-canvas hover:border-brand-navy/40",
                          )}
                        >
                          <Icon
                            name={sub.icon}
                            className={cx(
                              "mt-0.5 h-5 w-5 shrink-0",
                              active ? "text-brand-navy" : "text-brand-bronze",
                            )}
                          />
                          <div className="space-y-1">
                            <div className="font-display text-sm font-semibold text-ink">
                              {sub.label}
                            </div>
                            <div className="text-xs leading-relaxed text-ink-muted">
                              {sub.description}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <SmoothHeightPanel
                    active={
                      subtypeCfg.pricingMode === "variants" ||
                      Boolean(resolvedPricing.scopeDisclaimer)
                    }
                    reducedMotion={Boolean(prefersReducedMotion)}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {subtypeCfg.pricingMode === "variants" ? (
                        <motion.div
                          key={subtypeCfg.id}
                          initial={
                            prefersReducedMotion ? false : { opacity: 0, y: 6 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: 0, y: -4 }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.14,
                            ease: ARCHITECTURAL_EASE,
                          }}
                          className="space-y-3"
                        >
                          <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                            Modalidad de obra *
                          </span>
                          <div
                            className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                            role="radiogroup"
                            aria-label="Modalidad de obra"
                          >
                            {subtypeCfg.variants.map((variant) => {
                              const active =
                                state.subtypeVariant === variant.id;
                              return (
                                <button
                                  key={variant.id}
                                  type="button"
                                  role="radio"
                                  aria-checked={active}
                                  onClick={() =>
                                    updateField("subtypeVariant", variant.id)
                                  }
                                  className={cx(
                                    "flex min-h-[68px] cursor-pointer flex-col justify-start border p-3.5 text-left transition-colors",
                                    active
                                      ? "border-brand-navy bg-brand-navy-soft/45"
                                      : "border-bone-line bg-canvas hover:border-brand-navy/40",
                                  )}
                                >
                                  <span className="font-display text-xs font-semibold text-ink">
                                    {variant.label}
                                  </span>
                                  <span className="mt-1 text-xs leading-relaxed text-ink-muted">
                                    {variant.description}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          {resolvedPricing.scopeDisclaimer ? (
                            <div className="border-l-2 border-brand-bronze bg-bone px-4 py-3 text-xs leading-relaxed text-ink">
                              {resolvedPricing.scopeDisclaimer}
                            </div>
                          ) : null}
                        </motion.div>
                      ) : resolvedPricing.scopeDisclaimer ? (
                        <motion.div
                          key={`${subtypeCfg.id}-disclaimer`}
                          initial={
                            prefersReducedMotion ? false : { opacity: 0, y: 6 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: 0, y: -4 }
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.14,
                            ease: ARCHITECTURAL_EASE,
                          }}
                          className="border-l-2 border-brand-bronze bg-bone px-4 py-3 text-xs leading-relaxed text-ink"
                        >
                          {resolvedPricing.scopeDisclaimer}
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </SmoothHeightPanel>
                </fieldset>
              ) : null}

              {state.currentStep === 2 ? (
                <fieldset className="space-y-6">
                  <legend className="font-display text-lg font-medium text-ink">
                    2. Ubicación en ZMVM y escala de proyecto
                  </legend>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-municipality`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        Alcaldía o Municipio *
                      </label>
                      <select
                        id={`${uid}-municipality`}
                        value={state.municipalityKey}
                        onChange={(e) =>
                          updateField("municipalityKey", e.target.value)
                        }
                        className={INPUT_CLASS}
                      >
                        {Object.entries(
                          COINGENYA_CONFIG.municipalitiesZMVM,
                        ).map(([key, info]) => (
                          <option key={key} value={key}>
                            {info.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-postal`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        Código Postal (opcional)
                      </label>
                      <input
                        id={`${uid}-postal`}
                        type="text"
                        maxLength={5}
                        inputMode="numeric"
                        placeholder="Ej. 03100"
                        value={state.postalCode}
                        onChange={(e) =>
                          updateField(
                            "postalCode",
                            e.target.value.replace(/\D/g, ""),
                          )
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-area`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        Superficie a intervenir (m²) *
                      </label>
                      <input
                        id={`${uid}-area`}
                        type="number"
                        min={10}
                        max={50000}
                        step={1}
                        value={state.areaM2 || ""}
                        onChange={(e) =>
                          updateField("areaM2", Number(e.target.value || 0))
                        }
                        className={cx(INPUT_CLASS, "tabular-nums")}
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-levels`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        Niveles sobre banqueta *
                      </label>
                      <input
                        id={`${uid}-levels`}
                        type="number"
                        min={1}
                        max={30}
                        step={1}
                        value={state.levels}
                        onChange={(e) =>
                          updateField(
                            "levels",
                            Math.max(1, Number(e.target.value || 1)),
                          )
                        }
                        className={cx(INPUT_CLASS, "tabular-nums")}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                      Superficie sugerida
                    </span>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {AREA_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => updateField("areaM2", preset)}
                          className={cx(
                            "min-h-[44px] cursor-pointer border px-3 py-2 font-display text-xs font-medium tabular-nums transition-colors",
                            state.areaM2 === preset
                              ? "border-brand-navy bg-brand-navy-soft/45 text-brand-navy"
                              : "border-bone-line bg-canvas text-ink hover:border-brand-navy/40",
                          )}
                        >
                          {preset} m²
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                      Excavación o topografía
                    </span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <label
                        className={cx(
                          "flex min-h-[56px] cursor-pointer items-center gap-3 border px-4 py-3 text-sm text-ink transition-colors",
                          state.hasBasement
                            ? "border-brand-navy bg-brand-navy-soft/45"
                            : "border-bone-line bg-canvas hover:border-brand-navy/40",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={state.hasBasement}
                          onChange={(e) =>
                            updateField("hasBasement", e.target.checked)
                          }
                          className="h-4 w-4 shrink-0 accent-brand-navy"
                        />
                        <span>Incluye sótano o excavación profunda</span>
                      </label>
                      <label
                        className={cx(
                          "flex min-h-[56px] cursor-pointer items-center gap-3 border px-4 py-3 text-sm text-ink transition-colors",
                          state.hasSteepSlope
                            ? "border-brand-navy bg-brand-navy-soft/45"
                            : "border-bone-line bg-canvas hover:border-brand-navy/40",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={state.hasSteepSlope}
                          onChange={(e) =>
                            updateField("hasSteepSlope", e.target.checked)
                          }
                          className="h-4 w-4 shrink-0 accent-brand-navy"
                        />
                        <span>Terreno con desnivel pronunciado</span>
                      </label>
                    </div>
                  </div>
                </fieldset>
              ) : null}

              {state.currentStep === 3 ? (
                <fieldset className="space-y-6">
                  <legend className="font-display text-lg font-medium text-ink">
                    3. Condiciones del sitio y gama de acabados
                  </legend>

                  <div className="space-y-2.5">
                    <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                      Estado actual del inmueble o terreno
                    </span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {SITE_CONDITION_OPTIONS.map((item) => {
                        const active = state.siteCondition === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              updateField("siteCondition", item.id)
                            }
                            className={cx(
                              "flex min-h-[68px] cursor-pointer flex-col justify-start border px-4 py-3 text-left transition-colors",
                              active
                                ? "border-brand-navy bg-brand-navy-soft/45"
                                : "border-bone-line bg-canvas hover:border-brand-navy/40",
                            )}
                          >
                            <span className="font-display text-xs font-semibold text-ink">
                              {item.label}
                            </span>
                            {item.description ? (
                              <span className="mt-1 text-xs leading-snug text-ink-muted">
                                {item.description}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                      Acceso y horario de ejecución
                    </span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {ACCESS_LOGISTICS_OPTIONS.map((item) => {
                        const active = state.accessLogistics === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              updateField("accessLogistics", item.id)
                            }
                            className={cx(
                              "flex min-h-[68px] cursor-pointer flex-col justify-start border px-4 py-3 text-left transition-colors",
                              active
                                ? "border-brand-navy bg-brand-navy-soft/45"
                                : "border-bone-line bg-canvas hover:border-brand-navy/40",
                            )}
                          >
                            <span className="font-display text-xs font-semibold text-ink">
                              {item.label}
                            </span>
                            {item.description ? (
                              <span className="mt-1 text-xs leading-snug text-ink-muted">
                                {item.description}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {usesGrades ? (
                    <div className="space-y-2.5">
                      <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                        Gama de acabados
                      </span>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {FINISH_GRADE_OPTIONS.map((item) => {
                          const active = state.finishGrade === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                updateField("finishGrade", item.id)
                              }
                              className={cx(
                                "flex min-h-[96px] cursor-pointer flex-col justify-start border p-4 text-left transition-colors",
                                active
                                  ? "border-brand-navy bg-brand-navy-soft/45"
                                  : "border-bone-line bg-canvas hover:border-brand-navy/40",
                              )}
                            >
                              <span className="font-display text-sm font-semibold text-ink">
                                {item.label}
                              </span>
                              <span className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                                {item.description}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="border-l-2 border-brand-bronze bg-bone px-4 py-3 text-xs leading-relaxed text-ink">
                      La modalidad seleccionada ya define su especificación
                      constructiva base, por lo que no requiere elegir gama de
                      acabados en este paso.
                    </div>
                  )}
                </fieldset>
              ) : null}

              {state.currentStep === 4 ? (
                <fieldset className="space-y-6">
                  <legend className="font-display text-lg font-medium text-ink">
                    4. Alcance adicional y ritmo de ejecución
                  </legend>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                        Diseño e ingenierías
                      </span>
                      <span className="text-xs text-ink-muted">
                        Gama aplicada:{" "}
                        <strong className="font-medium text-brand-navy">
                          {getFinishGradeLabel(activeEngineeringGrade)}
                        </strong>
                      </span>
                    </div>

                    {!usesGrades && hasSelectedDesignPhase ? (
                      <div className="space-y-2 border border-bone-line bg-bone/60 p-3.5">
                        <span className="block font-display text-xs font-medium uppercase tracking-[0.08em] text-ink">
                          Nivel de especificación para diseño e ingenierías
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {FINISH_GRADE_OPTIONS.map((item) => {
                            const active = state.engineeringGrade === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() =>
                                  updateField("engineeringGrade", item.id)
                                }
                                className={cx(
                                  "min-h-[40px] cursor-pointer border px-3 py-2 font-display text-xs font-medium transition-colors",
                                  active
                                    ? "border-brand-navy bg-brand-navy text-canvas"
                                    : "border-bone-line bg-canvas text-ink hover:border-brand-navy/40",
                                )}
                              >
                                {item.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    {DESIGN_PHASE_ORDER.map((phaseId) => {
                      const cfg = COINGENYA_CONFIG.designPhases[phaseId];
                      const checked = state.extras.includes(phaseId);
                      return (
                        <label
                          key={phaseId}
                          className={cx(
                            "flex min-h-[60px] cursor-pointer items-start gap-3 border p-4 transition-colors",
                            checked
                              ? "border-brand-navy bg-brand-navy-soft/45"
                              : "border-bone-line bg-canvas hover:border-brand-navy/40",
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleExtra(phaseId)}
                            className="mt-1 h-4 w-4 shrink-0 accent-brand-navy"
                          />
                          <span>
                            <span className="block font-display text-sm font-semibold text-ink">
                              {cfg.label}
                            </span>
                            <span className="block text-xs leading-relaxed text-ink-muted">
                              {cfg.description}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="space-y-3 pt-2">
                    <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                      Permisos e instalaciones especiales
                    </span>
                    {PERCENTAGE_EXTRA_ORDER.map((extraId) => {
                      const cfg = COINGENYA_CONFIG.extras[extraId];
                      const checked = state.extras.includes(extraId);
                      return (
                        <label
                          key={extraId}
                          className={cx(
                            "flex min-h-[56px] cursor-pointer items-start gap-3 border p-4 transition-colors",
                            checked
                              ? "border-brand-navy bg-brand-navy-soft/45"
                              : "border-bone-line bg-canvas hover:border-brand-navy/40",
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleExtra(extraId)}
                            className="mt-1 h-4 w-4 shrink-0 accent-brand-navy"
                          />
                          <span>
                            <span className="block font-display text-sm font-semibold text-ink">
                              {cfg.label}
                            </span>
                            <span className="block text-xs leading-relaxed text-ink-muted">
                              {cfg.description}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <span className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink">
                      Ritmo de ejecución requerido
                    </span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {URGENCY_OPTIONS.map((item) => {
                        const active = state.urgency === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => updateField("urgency", item.id)}
                            className={cx(
                              "flex min-h-[60px] cursor-pointer flex-col justify-start border px-4 py-3 text-left transition-colors",
                              active
                                ? "border-brand-navy bg-brand-navy text-canvas"
                                : "border-bone-line bg-canvas text-ink hover:border-brand-navy/40",
                            )}
                          >
                            <span className="font-display text-sm font-medium">
                              {item.label}
                            </span>
                            {item.description ? (
                              <span
                                className={cx(
                                  "mt-1 text-xs leading-snug",
                                  active ? "text-canvas/80" : "text-ink-muted",
                                )}
                              >
                                {item.description}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </fieldset>
              ) : null}

              {state.currentStep === 5 ? (
                <fieldset className="space-y-6">
                  <legend className="font-display text-lg font-medium text-ink">
                    5. Contexto del proyecto y datos para liberar tu estimado
                  </legend>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-tenure`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        Situación del inmueble
                      </label>
                      <select
                        id={`${uid}-tenure`}
                        value={state.tenure}
                        onChange={(e) =>
                          updateField(
                            "tenure",
                            e.target.value as QuoteFormState["tenure"],
                          )
                        }
                        className={INPUT_CLASS}
                      >
                        {TENURE_OPTIONS.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-timeline`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        Inicio estimado
                      </label>
                      <select
                        id={`${uid}-timeline`}
                        value={state.timeline}
                        onChange={(e) =>
                          updateField(
                            "timeline",
                            e.target.value as QuoteFormState["timeline"],
                          )
                        }
                        className={INPUT_CLASS}
                      >
                        {TIMELINE_OPTIONS.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-plans`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        ¿Cuentas con planos?
                      </label>
                      <select
                        id={`${uid}-plans`}
                        value={state.plansStatus}
                        onChange={(e) =>
                          updateField(
                            "plansStatus",
                            e.target.value as QuoteFormState["plansStatus"],
                          )
                        }
                        className={INPUT_CLASS}
                      >
                        {PLANS_STATUS_OPTIONS.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-budget`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        Situación presupuestal
                      </label>
                      <select
                        id={`${uid}-budget`}
                        value={state.budgetStatus}
                        onChange={(e) =>
                          updateField(
                            "budgetStatus",
                            e.target.value as QuoteFormState["budgetStatus"],
                          )
                        }
                        className={INPUT_CLASS}
                      >
                        {BUDGET_STATUS_OPTIONS.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-3">
                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-fullname`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        Nombre completo *
                      </label>
                      <input
                        id={`${uid}-fullname`}
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Ej. Arq. Roberto Méndez"
                        value={state.fullName}
                        onChange={(e) =>
                          updateField("fullName", e.target.value)
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-phone`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        WhatsApp (10 dígitos) *
                      </label>
                      <input
                        id={`${uid}-phone`}
                        type="tel"
                        required
                        maxLength={10}
                        inputMode="tel"
                        placeholder="5512345678"
                        value={state.phone}
                        onChange={(e) =>
                          updateField("phone", e.target.value.replace(/\D/g, ""))
                        }
                        className={cx(INPUT_CLASS, "tabular-nums")}
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor={`${uid}-email`}
                        className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                      >
                        Correo electrónico *
                      </label>
                      <input
                        id={`${uid}-email`}
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="correo@empresa.com"
                        value={state.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor={`${uid}-notes`}
                      className="block font-display text-xs font-medium uppercase tracking-[0.1em] text-ink"
                    >
                      Notas adicionales (opcional)
                    </label>
                    <textarea
                      id={`${uid}-notes`}
                      rows={2}
                      placeholder="Restricciones del inmueble, fecha objetivo o comentarios para nuestros socios."
                      value={state.notes ?? ""}
                      onChange={(e) => updateField("notes", e.target.value)}
                      className={cx(INPUT_CLASS, "min-h-[72px] resize-y")}
                    />
                  </div>
                </fieldset>
              ) : null}
            </motion.div>
          </AnimatePresence>

          {errors.length > 0 ? (
            <div
              role="alert"
              className="mt-5 border border-red-800/30 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {errors.join(" ")}
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-3">
              {state.currentStep > 1 ? (
                <Button type="button" variant="secondary" onClick={handlePrev}>
                  <Icon name="arrow-left" className="h-4 w-4" />
                  Anterior
                </Button>
              ) : onSwitchToDirect ? (
                <button
                  type="button"
                  onClick={onSwitchToDirect}
                  className="cursor-pointer font-display text-xs uppercase tracking-[0.12em] text-brand-bronze underline-offset-4 hover:underline"
                >
                  Prefiero enviar un mensaje directo
                </button>
              ) : null}
            </div>

            <div>
              {state.currentStep < 5 ? (
                <Button
                  key="btn-next"
                  type="button"
                  variant="primary"
                  arrow
                  onClick={handleNext}
                >
                  Siguiente paso
                </Button>
              ) : (
                <Button key="btn-submit" type="submit" variant="primary">
                  <Icon name="calculator" className="h-4 w-4" />
                  Ver estimado inmediato
                </Button>
              )}
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
