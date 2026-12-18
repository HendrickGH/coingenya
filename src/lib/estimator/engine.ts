import { buildWhatsAppUrl } from "@/lib/whatsapp";
import {
  COINGENYA_CONFIG,
  getFinishGradeLabel,
  isDesignPhaseId,
  isPercentageExtraId,
  resolveBasePricing,
} from "./config";
import type {
  EstimateOutput,
  EstimatorStep,
  ExtraServiceId,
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

function getExtraLabel(id: ExtraServiceId): string {
  if (isDesignPhaseId(id)) {
    return COINGENYA_CONFIG.designPhases[id].label;
  }
  return COINGENYA_CONFIG.extras[id].label;
}

export function validateStep(
  step: EstimatorStep,
  state: QuoteFormState,
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (step === 1) {
    if (!state.sector || !state.subtype) {
      errors.push("Selecciona un tipo de proyecto.");
    } else {
      const cfg = COINGENYA_CONFIG.subtypes[state.subtype];
      if (
        cfg.pricingMode === "variants" &&
        (!state.subtypeVariant ||
          !cfg.variants.some((item) => item.id === state.subtypeVariant))
      ) {
        errors.push("Selecciona una modalidad de obra.");
      }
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

    const trimmedEmail = state.email.trim();
    if (!trimmedEmail) {
      errors.push("Ingresa tu correo electrónico.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.push("El formato del correo electrónico no es válido.");
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Calificación comercial basada exclusivamente en las 4 señales del Levantamiento CSV:
 * - Propietario o contrato de arrendamiento firmado (+25)
 * - Inicio de obra menor a 3 meses (+25)
 * - Planos o proyecto arquitectónico completos (+25)
 * - Presupuesto aprobado / recursos propios listos (+25)
 *
 * Umbrales: CALIENTE >= 75 (3–4 señales) · TIBIO >= 50 (2 señales) · FRIO < 50 (0–1 señal).
 */
export function calculateLeadScore(state: QuoteFormState): {
  score: number;
  priority: LeadPriority;
  signals: string[];
} {
  let score = 0;
  const signals: string[] = [];

  if (state.tenure === "propietario") {
    score += 25;
    signals.push("Propietario del inmueble");
  } else if (state.tenure === "contrato_renta") {
    score += 25;
    signals.push("Contrato de arrendamiento firmado");
  }

  if (state.timeline === "inmediato_30d") {
    score += 25;
    signals.push("Inicio inmediato (<30 días)");
  } else if (state.timeline === "1_a_3_meses") {
    score += 25;
    signals.push("Inicio en 1 a 3 meses");
  }

  if (state.plansStatus === "completos") {
    score += 25;
    signals.push("Cuenta con planos o proyecto arquitectónico");
  }

  if (state.budgetStatus === "aprobado_propio") {
    score += 25;
    signals.push("Presupuesto aprobado / recursos propios listos");
  }

  const priority: LeadPriority =
    score >= 75 ? "CALIENTE" : score >= 50 ? "TIBIO" : "FRIO";

  return { score, priority, signals };
}

export function calculateEstimate(
  state: QuoteFormState,
  coingenyaWhatsappNumber: string,
): EstimateOutput {
  const subtypeCfg = COINGENYA_CONFIG.subtypes[state.subtype];
  const pricing = resolveBasePricing(state);
  const geoInfo = getZoneInfoForMunicipality(state.municipalityKey);

  // 1. Obra base directa (precio de venta al cliente por m², sin multiplicar por gama global)
  const rawBase = Math.round(state.areaM2 * pricing.unitRateM2);

  // 2. Ajuste geotécnico CDMX (ponderado por structuralWeight) + Edomex (+1% general)
  const isEdomex = geoInfo.zone === "EDOMEX_CONURBADO";
  const zoneMultiplier = COINGENYA_CONFIG.multipliers.geotech[geoInfo.zone];
  const geotechAdjustment = isEdomex
    ? 0
    : Math.round(rawBase * (zoneMultiplier - 1) * pricing.structuralWeight);
  const edomexAdjustment = isEdomex
    ? Math.round(rawBase * COINGENYA_CONFIG.multipliers.edomexAdjustmentRate)
    : 0;
  const locationAdjustedBase = rawBase + geotechAdjustment + edomexAdjustment;

  // 3. Sitio (tope único +8% si aplica sótano, desnivel o demolición previa), logística (+20%) y niveles (0%)
  const hasSiteDifficultyCap =
    state.hasBasement ||
    state.hasSteepSlope ||
    state.siteCondition === "demolicion_parcial";
  const siteFactor = hasSiteDifficultyCap
    ? 1 + COINGENYA_CONFIG.multipliers.siteDifficultyRate
    : 1;
  const extraLevelsFactor =
    state.levels > 2
      ? (state.levels - 2) * COINGENYA_CONFIG.multipliers.extraLevelPenalty
      : 0;
  const conditionFactor =
    COINGENYA_CONFIG.multipliers.siteCondition[state.siteCondition];
  const accessFactor =
    COINGENYA_CONFIG.multipliers.accessLogistics[state.accessLogistics];

  const adjustedConstruction = Math.round(
    locationAdjustedBase *
      (1 + extraLevelsFactor) *
      siteFactor *
      conditionFactor *
      accessFactor,
  );
  const siteAndLogisticsAdjustment = adjustedConstruction - locationAdjustedBase;

  // 4. Fases de diseño e ingenierías por m² (tabla Arq. Eric)
  const selectedDesignPhases = state.extras.filter(isDesignPhaseId);
  const effectiveEngineeringGrade =
    selectedDesignPhases.length > 0
      ? subtypeCfg.pricingMode === "grades"
        ? state.finishGrade
        : state.engineeringGrade
      : undefined;

  const designPhasesTotal = effectiveEngineeringGrade
    ? selectedDesignPhases.reduce((acc, phaseId) => {
        const rate =
          COINGENYA_CONFIG.designPhases[phaseId].ratesByGrade[
            effectiveEngineeringGrade
          ];
        return acc + Math.round(state.areaM2 * rate);
      }, 0)
    : 0;

  // 5. Adicionales porcentuales sobre obra ajustada (sin montos mínimos)
  const percentageExtrasTotal = state.extras
    .filter(isPercentageExtraId)
    .reduce((acc, extraKey) => {
      const cfg = COINGENYA_CONFIG.extras[extraKey];
      return acc + Math.round(adjustedConstruction * cfg.pct);
    }, 0);

  // 6. Urgencia Fast-Track (0% sobrecosto paramétrico, -20% en semanas)
  const subtotalBeforeUrgency =
    adjustedConstruction + designPhasesTotal + percentageExtrasTotal;
  const urgencyFactor = COINGENYA_CONFIG.multipliers.urgency[state.urgency];
  const subtotalBeforeIva = Math.round(subtotalBeforeUrgency * urgencyFactor);
  const urgencyAdjustment = subtotalBeforeIva - subtotalBeforeUrgency;

  // 7. IVA 16% + rango simétrico (-15% / +15%)
  const ivaRate = COINGENYA_CONFIG.ivaRate;
  const ivaAmount = Math.round(subtotalBeforeIva * ivaRate);
  const totalWithIva = subtotalBeforeIva + ivaAmount;

  const rangeMinSinIva = Math.round(
    subtotalBeforeIva * COINGENYA_CONFIG.rangeSpread.minFactor,
  );
  const rangeMaxSinIva = Math.round(
    subtotalBeforeIva * COINGENYA_CONFIG.rangeSpread.maxFactor,
  );
  const rangeMin = Math.round(
    totalWithIva * COINGENYA_CONFIG.rangeSpread.minFactor,
  );
  const rangeMax = Math.round(
    totalWithIva * COINGENYA_CONFIG.rangeSpread.maxFactor,
  );

  // 8. Duración estimada en semanas
  const rawWeeks = (state.areaM2 / 100) * pricing.weeksPer100M2;
  const urgencyTimeFactor = state.urgency === "fast_track" ? 0.8 : 1.0;
  const estimatedWeeks = Math.max(2, Math.round(rawWeeks * urgencyTimeFactor));

  // 9. Lead Scoring y deep-link WhatsApp dirigido a Coingenya
  const leadScoring = calculateLeadScore(state);
  const waParts = [
    `Hola Coingenya, soy ${state.fullName.trim()}.`,
    `Acabo de generar un estimado paramétrico para: ${pricing.effectiveSubtypeLabel} (${state.areaM2} m² en ${geoInfo.label}, gama: ${pricing.effectiveGradeLabel}).`,
    `Rango preliminar con IVA: ${formatCurrencyMXN(rangeMin)} – ${formatCurrencyMXN(rangeMax)} MXN (sin IVA: ${formatCurrencyMXN(rangeMinSinIva)} – ${formatCurrencyMXN(rangeMaxSinIva)} MXN · ${estimatedWeeks} semanas).`,
  ];
  if (pricing.ivaExemptionNote) {
    waParts.push("Me interesa validar si aplica exención de IVA para casa habitación nueva.");
  }
  waParts.push("Quisiera agendar revisión técnica de viabilidad.");

  return {
    appliedUnitRateM2: pricing.unitRateM2,
    effectiveSubtypeLabel: pricing.effectiveSubtypeLabel,
    effectiveGradeLabel: pricing.effectiveGradeLabel,
    effectiveEngineeringGrade,
    hasSiteDifficultyCap,
    subtotalBeforeIva,
    ivaRate,
    ivaAmount,
    totalWithIva,
    baseMidpoint: totalWithIva,
    rangeMinSinIva,
    rangeMaxSinIva,
    rangeMin,
    rangeMax,
    estimatedWeeks,
    detectedZone: geoInfo.zone,
    municipalityLabel: geoInfo.label,
    structuralWeightApplied: pricing.structuralWeight,
    ivaExemptionNote: pricing.ivaExemptionNote,
    scopeDisclaimer: pricing.scopeDisclaimer,
    breakdown: {
      baseConstruction: rawBase,
      geotechAdjustment,
      edomexAdjustment,
      siteAndLogisticsAdjustment,
      designPhasesTotal,
      percentageExtrasTotal,
      urgencyAdjustment,
      subtotalBeforeIva,
      ivaAmount,
      totalWithIva,
    },
    leadScoring,
    whatsappUrl: buildWhatsAppUrl(coingenyaWhatsappNumber, waParts.join(" ")),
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
    client_email: state.email.trim(),
    project_sector: state.sector.toUpperCase(),
    project_subtype: result.effectiveSubtypeLabel,
    subtype_variant: state.subtypeVariant ?? "N/A",
    location: `${result.municipalityLabel} (${result.detectedZone})${
      state.postalCode.trim() ? ` CP ${state.postalCode.trim()}` : ""
    }`,
    area_m2: `${state.areaM2} m²`,
    applied_rate_m2: `${formatCurrencyMXN(result.appliedUnitRateM2)}/m²`,
    levels: `${state.levels} niveles${state.hasBasement ? " + Sótano" : ""}`,
    has_steep_slope: state.hasSteepSlope ? "Sí" : "No",
    site_difficulty_applied: result.hasSiteDifficultyCap ? "Sí (+8% único)" : "No",
    finish_grade: result.effectiveGradeLabel,
    engineering_grade: result.effectiveEngineeringGrade
      ? getFinishGradeLabel(result.effectiveEngineeringGrade)
      : "No solicitado",
    site_condition: state.siteCondition,
    access_logistics: state.accessLogistics,
    urgency: state.urgency,
    extras:
      state.extras.map((id) => getExtraLabel(id)).join(", ") || "Ninguno",
    tenure: state.tenure,
    timeline: state.timeline,
    plans_status: state.plansStatus,
    budget_status: state.budgetStatus,
    notes: state.notes?.trim() || "Sin notas adicionales",
    estimate_subtotal_sin_iva: `${formatCurrencyMXN(result.subtotalBeforeIva)} MXN`,
    estimate_iva: `${formatCurrencyMXN(result.ivaAmount)} MXN (16%)`,
    estimate_total_con_iva: `${formatCurrencyMXN(result.totalWithIva)} MXN`,
    estimate_range_sin_iva: `${formatCurrencyMXN(result.rangeMinSinIva)} - ${formatCurrencyMXN(result.rangeMaxSinIva)} MXN`,
    estimate_range: `${formatCurrencyMXN(result.rangeMin)} - ${formatCurrencyMXN(result.rangeMax)} MXN (IVA incluido, ±15%)`,
    estimate_midpoint: `${formatCurrencyMXN(result.totalWithIva)} MXN (con IVA)`,
    estimated_weeks: `${result.estimatedWeeks} semanas`,
    whatsapp_link: result.whatsappUrl,
  };
}
