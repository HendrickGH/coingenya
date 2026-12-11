import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { COINGENYA_CONFIG } from "./config";
import type {
  EstimateOutput,
  EstimatorStep,
  GeotechZone,
  LeadPriority,
  QuoteFormState,
} from "./types";

const CURRENCY_FORMATTER = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

export function formatCurrencyMXN(amount: number): string {
  return CURRENCY_FORMATTER.format(amount);
}

export function getZoneInfoForMunicipality(municipalityKey: string): {
  label: string;
  zone: GeotechZone;
} {
  const record =
    COINGENYA_CONFIG.municipalitiesZMVM[
      municipalityKey as keyof typeof COINGENYA_CONFIG.municipalitiesZMVM
    ];
  if (record) return record;
  return {
    label: "ZMVM General",
    zone: "ZONA_II_TRANSICION",
  };
}

export function validateStep(
  step: EstimatorStep,
  state: QuoteFormState,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (step === 1) {
    if (!state.sector || !state.subtype) {
      errors.push("Selecciona un tipo de proyecto.");
    }
  }

  if (step === 2) {
    if (!state.municipalityKey) {
      errors.push("Selecciona alcaldía o municipio.");
    }
    if (!state.areaM2 || state.areaM2 < 10 || state.areaM2 > 50000) {
      errors.push("Ingresa una superficie válida entre 10 y 50,000 m².");
    }
    if (!state.levels || state.levels < 1 || state.levels > 30) {
      errors.push("El número de niveles debe estar entre 1 y 30.");
    }
    if (state.postalCode && !/^\d{5}$/.test(state.postalCode.trim())) {
      errors.push("El código postal debe tener 5 dígitos.");
    }
  }

  if (step === 5) {
    if (!state.fullName || state.fullName.trim().length < 3) {
      errors.push("Ingresa tu nombre completo.");
    }

    const cleanPhone = state.phone.replace(/\D/g, "");
    const isRepeatedDigits = /^(\d)\1{9}$/.test(cleanPhone);
    const isSequential =
      cleanPhone === "1234567890" || cleanPhone === "0123456789";

    if (cleanPhone.length !== 10 || isRepeatedDigits || isSequential) {
      errors.push("Ingresa un número de WhatsApp válido de 10 dígitos.");
    }

    if (
      state.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim())
    ) {
      errors.push("El formato del correo electrónico no es válido.");
    }
  }

  return { valid: errors.length === 0, errors };
}

export function calculateLeadScore(
  state: QuoteFormState,
  estimatedMidpoint: number,
): {
  score: number;
  priority: LeadPriority;
  signals: string[];
} {
  let score = 0;
  const signals: string[] = [];

  if (state.tenure === "propietario") {
    score += 35;
    signals.push("Propietario del inmueble");
  } else if (state.tenure === "contrato_renta") {
    score += 25;
    signals.push("Contrato de arrendamiento firmado");
  }

  if (state.timeline === "inmediato_30d") {
    score += 35;
    signals.push("Inicio inmediato (<30 días)");
  } else if (state.timeline === "1_a_3_meses") {
    score += 25;
    signals.push("Inicio en 1 a 3 meses");
  } else if (state.timeline === "3_a_6_meses") {
    score += 10;
  }

  if (state.plansStatus === "completos") {
    score += 20;
    signals.push("Cuenta con proyecto/planos");
  } else if (state.extras.includes("proyecto_ejecutivo")) {
    score += 15;
    signals.push("Solicita proyecto ejecutivo");
  }

  if (estimatedMidpoint >= 1500000) {
    score += 10;
    signals.push("Ticket proyectado alto");
  }

  const priority: LeadPriority =
    score >= 75 ? "CALIENTE" : score >= 45 ? "TIBIO" : "FRIO";

  return { score, priority, signals };
}

export function calculateEstimate(
  state: QuoteFormState,
  coingenyaWhatsappNumber: string,
): EstimateOutput {
  const subtypeCfg = COINGENYA_CONFIG.subtypes[state.subtype];
  const geoInfo = getZoneInfoForMunicipality(state.municipalityKey);

  // 1. Base directa por m2
  const rawBase = state.areaM2 * subtypeCfg.baseRateM2;

  // 2. Ajuste geotécnico aplicado exclusivamente al peso estructural de la tipología
  const zoneMultiplier = COINGENYA_CONFIG.multipliers.geotech[geoInfo.zone];
  const effectiveGeoFactor = 1 + (zoneMultiplier - 1) * subtypeCfg.structuralWeight;
  const geotechAdjustment = rawBase * (effectiveGeoFactor - 1);

  // 3. Complejidad vertical, sótano, estado actual, logística y gama
  const extraLevelsFactor =
    state.levels > 2
      ? (state.levels - 2) * COINGENYA_CONFIG.multipliers.extraLevelPenalty
      : 0;
  const basementFactor = state.hasBasement
    ? COINGENYA_CONFIG.multipliers.basementPenalty
    : 0;
  const verticalFactor = 1 + extraLevelsFactor + basementFactor;

  const conditionFactor =
    COINGENYA_CONFIG.multipliers.siteCondition[state.siteCondition];
  const accessFactor =
    COINGENYA_CONFIG.multipliers.accessLogistics[state.accessLogistics];
  const gradeFactor =
    COINGENYA_CONFIG.multipliers.finishGrade[state.finishGrade];

  const adjustedConstruction =
    (rawBase + geotechAdjustment) *
    verticalFactor *
    conditionFactor *
    accessFactor *
    gradeFactor;

  const complexityAndAccess =
    adjustedConstruction - (rawBase + geotechAdjustment);

  // 4. Partidas adicionales (pre-construcción e instalaciones especiales)
  const extrasTotal = state.extras.reduce((acc, extraKey) => {
    const cfg = COINGENYA_CONFIG.extras[extraKey];
    const computed = Math.max(adjustedConstruction * cfg.pct, cfg.minAmount);
    return acc + computed;
  }, 0);

  // 5. Factor de urgencia (Fast-Track)
  const subtotalBeforeUrgency = adjustedConstruction + extrasTotal;
  const urgencyFactor = COINGENYA_CONFIG.multipliers.urgency[state.urgency];
  const baseMidpoint = Math.round(subtotalBeforeUrgency * urgencyFactor);
  const urgencyAdjustment = baseMidpoint - subtotalBeforeUrgency;

  // 6. Rango asimétrico conservador (-20% / +25%)
  const rangeMin = Math.round(
    baseMidpoint * COINGENYA_CONFIG.rangeSpread.minFactor,
  );
  const rangeMax = Math.round(
    baseMidpoint * COINGENYA_CONFIG.rangeSpread.maxFactor,
  );

  // 7. Duración estimada en semanas
  const rawWeeks = (state.areaM2 / 100) * subtypeCfg.weeksPer100M2;
  const urgencyTimeFactor = state.urgency === "fast_track" ? 0.8 : 1.0;
  const estimatedWeeks = Math.max(2, Math.round(rawWeeks * urgencyTimeFactor));

  // 8. Lead Scoring & Deep-link WhatsApp dirigido a Coingenya (no al teléfono del prospecto)
  const leadScoring = calculateLeadScore(state, baseMidpoint);
  const waMessage = [
    `Hola Coingenya, soy ${state.fullName.trim()}.`,
    `Acabo de generar un estimado paramétrico para: ${subtypeCfg.label} (${state.areaM2} m² en ${geoInfo.label}).`,
    `Rango preliminar: ${formatCurrencyMXN(rangeMin)} – ${formatCurrencyMXN(rangeMax)} MXN (${estimatedWeeks} semanas).`,
    "Quisiera agendar revisión técnica de viabilidad.",
  ].join(" ");

  return {
    baseMidpoint,
    rangeMin,
    rangeMax,
    estimatedWeeks,
    detectedZone: geoInfo.zone,
    municipalityLabel: geoInfo.label,
    breakdown: {
      baseConstruction: Math.round(rawBase),
      geotechAdjustment: Math.round(geotechAdjustment),
      complexityAndAccess: Math.round(complexityAndAccess),
      extrasTotal: Math.round(extrasTotal),
      urgencyAdjustment: Math.round(urgencyAdjustment),
    },
    leadScoring,
    whatsappUrl: buildWhatsAppUrl(coingenyaWhatsappNumber, waMessage),
  };
}

export function buildEmailJSPayload(
  state: QuoteFormState,
  result: EstimateOutput,
): Record<string, string> {
  return {
    lead_priority: result.leadScoring.priority,
    lead_score: `${result.leadScoring.score}/100`,
    lead_signals:
      result.leadScoring.signals.join(" | ") || "Sin señales prioritarias",
    client_name: state.fullName.trim(),
    client_phone: state.phone.trim(),
    client_email: state.email.trim() || "No proporcionado",
    project_sector: state.sector.toUpperCase(),
    project_subtype: COINGENYA_CONFIG.subtypes[state.subtype].label,
    location: `${result.municipalityLabel} (${result.detectedZone})${
      state.postalCode.trim() ? ` CP ${state.postalCode.trim()}` : ""
    }`,
    area_m2: `${state.areaM2} m²`,
    levels: `${state.levels} niveles${state.hasBasement ? " + Sótano" : ""}`,
    finish_grade: state.finishGrade.toUpperCase(),
    site_condition: state.siteCondition,
    access_logistics: state.accessLogistics,
    extras:
      state.extras.map((k) => COINGENYA_CONFIG.extras[k].label).join(", ") ||
      "Ninguno",
    tenure: state.tenure,
    timeline: state.timeline,
    plans_status: state.plansStatus,
    notes: state.notes?.trim() || "Sin notas adicionales",
    estimate_range: `${formatCurrencyMXN(result.rangeMin)} - ${formatCurrencyMXN(result.rangeMax)} MXN`,
    estimate_midpoint: formatCurrencyMXN(result.baseMidpoint),
    estimated_weeks: `${result.estimatedWeeks} semanas`,
    whatsapp_link: result.whatsappUrl,
  };
}
