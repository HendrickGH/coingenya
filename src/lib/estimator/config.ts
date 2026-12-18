import type { IconName } from "@/components/atoms/Icon";
import type {
  AccessLogistics,
  BudgetStatus,
  DesignPhaseId,
  ExtraServiceId,
  FinishGrade,
  GeotechZone,
  PercentageExtraId,
  PlansStatus,
  ProjectSubtypeId,
  QuoteFormState,
  SectorId,
  SiteCondition,
  StartTimeline,
  SubtypeVariantId,
  TenureStatus,
  UrgencyLevel,
} from "./types";

export interface SubtypeVariantConfig {
  id: SubtypeVariantId;
  label: string;
  description: string;
  rateM2: number;
  structuralWeight: number;
  weeksPer100M2: number;
  scopeDisclaimer?: string;
}

interface SubtypeBaseConfig {
  id: ProjectSubtypeId;
  sector: SectorId;
  label: string;
  description: string;
  icon: IconName;
  scopeDisclaimer?: string;
  ivaExemptionNote?: string;
}

export interface GradesSubtypeConfig extends SubtypeBaseConfig {
  pricingMode: "grades";
  ratesByGrade: Record<FinishGrade, number>;
  structuralWeight: number;
  weeksPer100M2: number;
}

export interface VariantsSubtypeConfig extends SubtypeBaseConfig {
  pricingMode: "variants";
  defaultVariantId: SubtypeVariantId;
  variants: SubtypeVariantConfig[];
}

export interface FixedSubtypeConfig extends SubtypeBaseConfig {
  pricingMode: "fixed";
  fixedRateM2: number;
  structuralWeight: number;
  weeksPer100M2: number;
}

export type SubtypeConfig =
  | GradesSubtypeConfig
  | VariantsSubtypeConfig
  | FixedSubtypeConfig;

export interface OptionMeta<T extends string> {
  id: T;
  label: string;
  description?: string;
}

export const GEOTECH_ZONE_LABELS: Record<GeotechZone, string> = {
  ZONA_I_LOMAS: "Zona I — Lomas / Terreno Firme",
  ZONA_II_TRANSICION: "Zona II — Transición",
  ZONA_III_LACUSTRE: "Zona III — Lacustre (Baja Capacidad Portante)",
  EDOMEX_CONURBADO: "Edomex Conurbado",
};

export const SECTOR_OPTIONS: Array<{
  id: SectorId;
  label: string;
  icon: IconName;
}> = [
  { id: "residencial", label: "Residencial", icon: "home" },
  { id: "corporativo", label: "Corporativo / Comercial", icon: "building-2" },
  { id: "civil", label: "Obra Civil", icon: "hard-hat" },
];

export const SITE_CONDITION_OPTIONS: OptionMeta<SiteCondition>[] = [
  {
    id: "terreno_plano",
    label: "Terreno plano / libre",
    description: "Sin demoliciones previas ni descuentos adicionales.",
  },
  {
    id: "obra_gris",
    label: "Obra gris existente",
    description: "Dato de referencia (0% ajuste sobre tarifa base).",
  },
  {
    id: "demolicion_parcial",
    label: "Requiere demolición previa",
    description: "Comparte el tope único de +8% con sótano y desnivel.",
  },
];

export const ACCESS_LOGISTICS_OPTIONS: OptionMeta<AccessLogistics>[] = [
  {
    id: "normal_diurno",
    label: "Acceso normal diurno",
    description: "Sin restricciones de horario ni maniobra de camión.",
  },
  {
    id: "restringido",
    label: "Logística restringida (+20%)",
    description:
      "Torre corporativa, plaza comercial, horario nocturno o callejón sin acceso de camión.",
  },
];

export const FINISH_GRADE_OPTIONS: OptionMeta<FinishGrade>[] = [
  {
    id: "estandar",
    label: "Estándar",
    description: "Especificación funcional y materiales comerciales durables.",
  },
  {
    id: "plus",
    label: "Plus",
    description:
      "Gama media: porcelanatos gran formato, carpintería a medida y cancelería superior.",
  },
  {
    id: "premium",
    label: "Premium",
    description:
      "Alta gama / AAA: piedras naturales, maderas finas, iluminación arquitectónica y detalles a medida.",
  },
];

export const URGENCY_OPTIONS: OptionMeta<UrgencyLevel>[] = [
  {
    id: "normal",
    label: "Plazo estándar de obra",
    description: "Secuencia constructiva regular según alcance.",
  },
  {
    id: "fast_track",
    label: "Ejecución acelerada (Fast-Track)",
    description: "Prioriza calendario (−20% en semanas estimadas, 0% recargo paramétrico).",
  },
];

export const TENURE_OPTIONS: OptionMeta<TenureStatus>[] = [
  { id: "propietario", label: "Ya soy propietario" },
  { id: "contrato_renta", label: "Tengo contrato de arrendamiento firmado" },
  { id: "buscando_evaluando", label: "Apenas estoy evaluando opciones" },
];

export const TIMELINE_OPTIONS: OptionMeta<StartTimeline>[] = [
  { id: "inmediato_30d", label: "En menos de 30 días" },
  { id: "1_a_3_meses", label: "De 1 a 3 meses" },
  { id: "3_a_6_meses", label: "De 3 a 6 meses" },
  { id: "solo_explorando", label: "Solo estoy cotizando por ahora" },
];

export const PLANS_STATUS_OPTIONS: OptionMeta<PlansStatus>[] = [
  { id: "completos", label: "Sí, planos o proyecto arquitectónico" },
  { id: "boceto", label: "Solo boceto o medidas" },
  { id: "sin_planos", label: "No, requiero diseño" },
];

export const BUDGET_STATUS_OPTIONS: OptionMeta<BudgetStatus>[] = [
  { id: "aprobado_propio", label: "Presupuesto aprobado / recursos propios listos" },
  { id: "en_financiamiento", label: "En trámite de crédito o por aprobar" },
  { id: "por_definir", label: "Aún estoy definiendo presupuesto" },
];

export const DESIGN_PHASE_ORDER: readonly DesignPhaseId[] = [
  "ante_proyecto",
  "proyecto_arq",
  "proyecto_ejecutivo",
] as const;

export const PERCENTAGE_EXTRA_ORDER: readonly PercentageExtraId[] = [
  "gestoria_dro",
  "instalaciones_especiales",
] as const;

export function isDesignPhaseId(id: ExtraServiceId): id is DesignPhaseId {
  return (DESIGN_PHASE_ORDER as readonly string[]).includes(id);
}

export function isPercentageExtraId(id: ExtraServiceId): id is PercentageExtraId {
  return (PERCENTAGE_EXTRA_ORDER as readonly string[]).includes(id);
}

export const RES_NUEVA_IVA_EXEMPTION_NOTE =
  "Nota fiscal: en construcción de casa habitación nueva podría aplicar exención de IVA conforme a la legislación vigente (sujeto a validación contable y alcance contractual).";

export const CLINICA_SCOPE_DISCLAIMER =
  "La tarifa no incluye equipamiento médico/dental ni mobiliario de especialidad.";

/**
 * Parámetros calibrados con el Levantamiento Paramétrico CSV (2026-12-12)
 * y la tabla de costos por m² de diseño e ingenierías de Arq. Eric (2026-12-18).
 *
 * Todas las tarifas por m² corresponden a precio de venta al cliente
 * (ya incluyen indirectos, financiamiento y utilidad; no se suma el 25.4% referencial).
 */
export const COINGENYA_CONFIG = {
  ivaRate: 0.16,

  rangeSpread: {
    minFactor: 0.85,
    maxFactor: 1.15,
  },

  subtypes: {
    res_nueva: {
      id: "res_nueva",
      sector: "residencial",
      label: "Obra Nueva Residencial",
      description: "Construcción de casa habitación desde cero sobre terreno.",
      pricingMode: "grades",
      ratesByGrade: {
        estandar: 12500,
        plus: 23500,
        premium: 36500,
      },
      structuralWeight: 0.42,
      weeksPer100M2: 14,
      ivaExemptionNote: RES_NUEVA_IVA_EXEMPTION_NOTE,
      icon: "home",
    },
    res_ampliacion: {
      id: "res_ampliacion",
      sector: "residencial",
      label: "Ampliación Estructural",
      description: "Crecimiento vertical de niveles o expansión horizontal.",
      pricingMode: "grades",
      ratesByGrade: {
        estandar: 14500,
        plus: 21500,
        premium: 32500,
      },
      structuralWeight: 0.48,
      weeksPer100M2: 12,
      icon: "layers",
    },
    res_remodelacion_integral: {
      id: "res_remodelacion_integral",
      sector: "residencial",
      label: "Remodelación Integral",
      description:
        "Redistribución de muros, instalaciones completas y acabados.",
      pricingMode: "grades",
      ratesByGrade: {
        estandar: 11500,
        plus: 22000,
        premium: 47000,
      },
      structuralWeight: 0.15,
      weeksPer100M2: 10,
      icon: "hammer",
    },
    res_remodelacion_parcial: {
      id: "res_remodelacion_parcial",
      sector: "residencial",
      label: "Remodelación Parcial",
      description:
        "Renovación cosmética de acabados sin intervención estructural ni redes principales.",
      pricingMode: "grades",
      ratesByGrade: {
        estandar: 3500,
        plus: 5000,
        premium: 6500,
      },
      structuralWeight: 0.0,
      weeksPer100M2: 5,
      icon: "paint-roller",
    },
    corp_oficinas: {
      id: "corp_oficinas",
      sector: "corporativo",
      label: "Oficinas Corporativas",
      description:
        "Adecuación (fit-out) sobre obra gris, cancelería, voz/datos y plafones. Tarifa única referencial.",
      pricingMode: "fixed",
      fixedRateM2: 45000,
      structuralWeight: 0.08,
      weeksPer100M2: 8,
      icon: "building-2",
    },
    com_local: {
      id: "com_local",
      sector: "corporativo",
      label: "Local Comercial / Retail",
      description:
        "Construcción desde cero o remodelación para locales comerciales, bodegas y retail.",
      pricingMode: "variants",
      defaultVariantId: "local_nuevo_con_acabados",
      variants: [
        {
          id: "local_nuevo_sin_acabados",
          label: "Desde cero sin acabados (local / bodega)",
          description: "Casco y obra gris comercial sin acabados finales.",
          rateM2: 6500,
          structuralWeight: 0.35,
          weeksPer100M2: 7,
        },
        {
          id: "local_nuevo_con_acabados",
          label: "Desde cero con acabados (local / bodega)",
          description: "Construcción completa con acabados comerciales.",
          rateM2: 21000,
          structuralWeight: 0.35,
          weeksPer100M2: 9,
        },
        {
          id: "local_remodelacion",
          label: "Remodelación básica de local",
          description: "Adecuación ligera sobre local comercial existente.",
          rateM2: 5500,
          structuralWeight: 0.08,
          weeksPer100M2: 5,
        },
        {
          id: "retail_remodelacion",
          label: "Remodelación integral de retail",
          description: "Adecuación completa para tienda de marca / punto de venta.",
          rateM2: 25000,
          structuralWeight: 0.1,
          weeksPer100M2: 8,
        },
      ],
      icon: "store",
    },
    com_restaurante: {
      id: "com_restaurante",
      sector: "corporativo",
      label: "Restaurante / Alimentos",
      description:
        "Área de comensales, cocina industrial, extracción y trampa de grasa.",
      pricingMode: "variants",
      defaultVariantId: "rest_desde_cero",
      variants: [
        {
          id: "rest_desde_cero",
          label: "Desde cero",
          description: "Construcción y adecuación integral para operación de alimentos.",
          rateM2: 25950,
          structuralWeight: 0.35,
          weeksPer100M2: 11,
        },
        {
          id: "rest_remodelacion",
          label: "Remodelación",
          description: "Adecuación o renovación sobre local existente.",
          rateM2: 15500,
          structuralWeight: 0.12,
          weeksPer100M2: 8,
        },
      ],
      icon: "utensils",
    },
    salud_clinica: {
      id: "salud_clinica",
      sector: "corporativo",
      label: "Clínica / Consultorio",
      description:
        "Adecuación sanitaria, instalaciones especiales y divisiones acústicas.",
      pricingMode: "variants",
      defaultVariantId: "clinica_desde_cero",
      scopeDisclaimer: CLINICA_SCOPE_DISCLAIMER,
      variants: [
        {
          id: "clinica_desde_cero",
          label: "Desde cero (sin equipamiento)",
          description: "Obra y adecuación médica sin mobiliario ni equipo de especialidad.",
          rateM2: 15000,
          structuralWeight: 0.35,
          weeksPer100M2: 9,
          scopeDisclaimer: CLINICA_SCOPE_DISCLAIMER,
        },
        {
          id: "clinica_remodelacion",
          label: "Remodelación",
          description: "Readecuación sanitaria y de instalaciones sobre inmueble existente.",
          rateM2: 18000,
          structuralWeight: 0.1,
          weeksPer100M2: 9,
          scopeDisclaimer: CLINICA_SCOPE_DISCLAIMER,
        },
      ],
      icon: "stethoscope",
    },
    civil_general: {
      id: "civil_general",
      sector: "civil",
      label: "Obra Civil Menor",
      description:
        "Bardeos, cimentaciones, firmes o urbanización básica. Tarifa única referencial.",
      pricingMode: "fixed",
      fixedRateM2: 4000,
      structuralWeight: 0.65,
      weeksPer100M2: 6,
      icon: "hard-hat",
    },
  } satisfies Record<ProjectSubtypeId, SubtypeConfig>,

  municipalitiesZMVM: {
    benito_juarez: { label: "Benito Juárez (CDMX)", zone: "ZONA_III_LACUSTRE" },
    cuauhtemoc: { label: "Cuauhtémoc (CDMX)", zone: "ZONA_III_LACUSTRE" },
    miguel_hidalgo: { label: "Miguel Hidalgo (CDMX)", zone: "ZONA_II_TRANSICION" },
    coyoacan: { label: "Coyoacán (CDMX)", zone: "ZONA_II_TRANSICION" },
    alvaro_obregon: { label: "Álvaro Obregón (CDMX)", zone: "ZONA_I_LOMAS" },
    cuajimalpa: { label: "Cuajimalpa (CDMX)", zone: "ZONA_I_LOMAS" },
    tlalpan: { label: "Tlalpan (CDMX)", zone: "ZONA_I_LOMAS" },
    iztapalapa: { label: "Iztapalapa (CDMX)", zone: "ZONA_III_LACUSTRE" },
    gam: { label: "Gustavo A. Madero (CDMX)", zone: "ZONA_III_LACUSTRE" },
    azcapotzalco: { label: "Azcapotzalco (CDMX)", zone: "ZONA_II_TRANSICION" },
    naucalpan: { label: "Naucalpan (Edomex)", zone: "EDOMEX_CONURBADO" },
    huixquilucan: { label: "Huixquilucan (Edomex)", zone: "EDOMEX_CONURBADO" },
    tlalnepantla: { label: "Tlalnepantla (Edomex)", zone: "EDOMEX_CONURBADO" },
    atizapan: { label: "Atizapán de Zaragoza (Edomex)", zone: "EDOMEX_CONURBADO" },
  } satisfies Record<string, { label: string; zone: GeotechZone }>,

  multipliers: {
    /**
     * Regla de negocio confirmada (2026-12-18):
     * - CDMX Lomas: 0% · Transición: +8% · Lacustre: +16%.
     * - Se pondera únicamente por `structuralWeight` (cimentación y estructura).
     * - Edomex se calcula aparte vía `edomexAdjustmentRate` (1% general).
     */
    geotech: {
      ZONA_I_LOMAS: 1.0,
      ZONA_II_TRANSICION: 1.08,
      ZONA_III_LACUSTRE: 1.16,
      EDOMEX_CONURBADO: 1.0,
    } satisfies Record<GeotechZone, number>,

    /** Ajuste general de +1% para municipios conurbados de Edomex (independiente del peso estructural). */
    edomexAdjustmentRate: 0.01,

    /** `obra_gris` es informativo (0%, sin descuento); `demolicion_parcial` activa el tope único +8%. */
    siteCondition: {
      terreno_plano: 1.0,
      obra_gris: 1.0,
      demolicion_parcial: 1.0,
    } satisfies Record<SiteCondition, number>,

    /** Tope único +8% si aplica demolición previa, sótano o terreno con desnivel pronunciado. */
    siteDifficultyRate: 0.08,

    accessLogistics: {
      normal_diurno: 1.0,
      restringido: 1.2,
    } satisfies Record<AccessLogistics, number>,

    /** Fast-Track: 0% de sobrecosto paramétrico; reduce plazo estimado a 0.8× (mín. 2 semanas). */
    urgency: {
      normal: 1.0,
      fast_track: 1.0,
    } satisfies Record<UrgencyLevel, number>,

    /** Decisión confirmada (2026-12-18): 0% recargo paramétrico por niveles adicionales sobre banqueta. */
    extraLevelPenalty: 0.0,
  },

  /** Costos por m² de diseño e ingenierías (tabla Arq. Eric, 2026-12-18). */
  designPhases: {
    ante_proyecto: {
      label: "Anteproyecto",
      description:
        "Propuesta general de diseño, distribución de espacios, planos básicos (plantas, cortes, alzados), representación visual en 3D y estimado preliminar de costos.",
      ratesByGrade: {
        estandar: 200,
        plus: 280,
        premium: 380,
      },
    },
    proyecto_arq: {
      label: "Proyecto Arquitectónico",
      description:
        "Planos arquitectónicos, acabados, carpintería, cancelería, herrería y detalles constructivos.",
      ratesByGrade: {
        estandar: 250,
        plus: 350,
        premium: 500,
      },
    },
    proyecto_ejecutivo: {
      label: "Proyecto Ejecutivo e Ingenierías",
      description:
        "Topografía, proyecto estructural, instalación hidráulica, sanitaria, eléctrica, gas y voz y datos.",
      ratesByGrade: {
        estandar: 350,
        plus: 500,
        premium: 700,
      },
    },
  } satisfies Record<
    DesignPhaseId,
    { label: string; description: string; ratesByGrade: Record<FinishGrade, number> }
  >,

  /** Partidas adicionales porcentuales sobre obra ajustada (sin montos mínimos). */
  extras: {
    gestoria_dro: {
      label: "Gestoría, Licencias y Firma de DRO",
      description:
        "Trámite de Manifestación de Construcción / Aviso y responsiva técnica (3% sobre obra).",
      pct: 0.03,
    },
    instalaciones_especiales: {
      label: "Instalaciones Especiales",
      description:
        "Aire acondicionado (HVAC), sistema contra incendios o extracción comercial (12% sobre obra).",
      pct: 0.12,
    },
  } satisfies Record<
    PercentageExtraId,
    { label: string; description: string; pct: number }
  >,
} as const;

export const INITIAL_QUOTE_STATE: QuoteFormState = {
  currentStep: 1,
  sector: "residencial",
  subtype: "res_nueva",
  subtypeVariant: undefined,
  municipalityKey: "benito_juarez",
  postalCode: "",
  areaM2: 240,
  levels: 2,
  hasBasement: false,
  hasSteepSlope: false,
  siteCondition: "terreno_plano",
  accessLogistics: "normal_diurno",
  finishGrade: "plus",
  engineeringGrade: "plus",
  extras: [],
  urgency: "normal",
  tenure: "propietario",
  timeline: "1_a_3_meses",
  plansStatus: "boceto",
  budgetStatus: "por_definir",
  fullName: "",
  phone: "",
  email: "",
  notes: "",
};

export function getFirstSubtypeForSector(sector: SectorId): ProjectSubtypeId {
  const match = Object.values(COINGENYA_CONFIG.subtypes).find(
    (item) => item.sector === sector,
  );
  return match ? match.id : "res_nueva";
}

export function getDefaultVariantForSubtype(
  subtypeId: ProjectSubtypeId,
): SubtypeVariantId | undefined {
  const cfg = COINGENYA_CONFIG.subtypes[subtypeId];
  return cfg.pricingMode === "variants" ? cfg.defaultVariantId : undefined;
}

export function getFinishGradeLabel(grade: FinishGrade): string {
  return (
    FINISH_GRADE_OPTIONS.find((item) => item.id === grade)?.label ?? grade
  );
}

export interface ResolvedBasePricing {
  unitRateM2: number;
  structuralWeight: number;
  weeksPer100M2: number;
  effectiveSubtypeLabel: string;
  effectiveGradeLabel: string;
  ivaExemptionNote?: string;
  scopeDisclaimer?: string;
}

export function resolveBasePricing(
  state: Pick<QuoteFormState, "subtype" | "subtypeVariant" | "finishGrade">,
): ResolvedBasePricing {
  const cfg: SubtypeConfig = COINGENYA_CONFIG.subtypes[state.subtype];

  if (cfg.pricingMode === "grades") {
    return {
      unitRateM2: cfg.ratesByGrade[state.finishGrade],
      structuralWeight: cfg.structuralWeight,
      weeksPer100M2: cfg.weeksPer100M2,
      effectiveSubtypeLabel: cfg.label,
      effectiveGradeLabel: getFinishGradeLabel(state.finishGrade),
      ivaExemptionNote: cfg.ivaExemptionNote,
      scopeDisclaimer: cfg.scopeDisclaimer,
    };
  }

  if (cfg.pricingMode === "variants") {
    const variant: SubtypeVariantConfig =
      cfg.variants.find((item) => item.id === state.subtypeVariant) ??
      cfg.variants.find((item) => item.id === cfg.defaultVariantId) ??
      cfg.variants[0];

    return {
      unitRateM2: variant.rateM2,
      structuralWeight: variant.structuralWeight,
      weeksPer100M2: variant.weeksPer100M2,
      effectiveSubtypeLabel: `${cfg.label} — ${variant.label}`,
      effectiveGradeLabel: "Según modalidad seleccionada",
      ivaExemptionNote: cfg.ivaExemptionNote,
      scopeDisclaimer: variant.scopeDisclaimer ?? cfg.scopeDisclaimer,
    };
  }

  return {
    unitRateM2: cfg.fixedRateM2,
    structuralWeight: cfg.structuralWeight,
    weeksPer100M2: cfg.weeksPer100M2,
    effectiveSubtypeLabel: cfg.label,
    effectiveGradeLabel: "Tarifa única referencial",
    ivaExemptionNote: cfg.ivaExemptionNote,
    scopeDisclaimer: cfg.scopeDisclaimer,
  };
}
