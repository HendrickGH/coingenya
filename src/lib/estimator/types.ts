export type SectorId = "residencial" | "corporativo" | "civil";

export type ProjectSubtypeId =
  | "res_nueva"
  | "res_ampliacion"
  | "res_remodelacion_integral"
  | "res_remodelacion_parcial"
  | "corp_oficinas"
  | "com_local"
  | "com_restaurante"
  | "salud_clinica"
  | "civil_general";

export type SubtypeVariantId =
  | "local_nuevo_sin_acabados"
  | "local_nuevo_con_acabados"
  | "local_remodelacion"
  | "retail_remodelacion"
  | "rest_desde_cero"
  | "rest_remodelacion"
  | "clinica_desde_cero"
  | "clinica_remodelacion";

export type GeotechZone =
  | "ZONA_I_LOMAS"
  | "ZONA_II_TRANSICION"
  | "ZONA_III_LACUSTRE"
  | "EDOMEX_CONURBADO";

export type SiteCondition =
  | "terreno_plano"
  | "obra_gris"
  | "demolicion_parcial";

export type AccessLogistics = "normal_diurno" | "restringido";

export type FinishGrade = "estandar" | "plus" | "premium";

export type UrgencyLevel = "normal" | "fast_track";

export type TenureStatus =
  | "propietario"
  | "contrato_renta"
  | "buscando_evaluando";

export type StartTimeline =
  | "inmediato_30d"
  | "1_a_3_meses"
  | "3_a_6_meses"
  | "solo_explorando";

export type PlansStatus = "completos" | "boceto" | "sin_planos";

export type BudgetStatus =
  | "aprobado_propio"
  | "en_financiamiento"
  | "por_definir";

export type DesignPhaseId =
  | "ante_proyecto"
  | "proyecto_arq"
  | "proyecto_ejecutivo";

export type PercentageExtraId = "gestoria_dro" | "instalaciones_especiales";

export type ExtraServiceId = DesignPhaseId | PercentageExtraId;

export type LeadPriority = "CALIENTE" | "TIBIO" | "FRIO";

export type EstimatorStep = 1 | 2 | 3 | 4 | 5;

export interface QuoteFormState {
  currentStep: EstimatorStep;
  sector: SectorId;
  subtype: ProjectSubtypeId;
  subtypeVariant?: SubtypeVariantId;
  municipalityKey: string;
  postalCode: string;
  areaM2: number;
  levels: number;
  hasBasement: boolean;
  hasSteepSlope: boolean;
  siteCondition: SiteCondition;
  accessLogistics: AccessLogistics;
  finishGrade: FinishGrade;
  /** Gama aplicable a fases de diseño/ingeniería cuando la obra no usa matriz por gama. */
  engineeringGrade: FinishGrade;
  extras: ExtraServiceId[];
  urgency: UrgencyLevel;
  tenure: TenureStatus;
  timeline: StartTimeline;
  plansStatus: PlansStatus;
  budgetStatus: BudgetStatus;
  fullName: string;
  phone: string;
  email: string;
  notes?: string;
}

export interface EstimateOutput {
  appliedUnitRateM2: number;
  effectiveSubtypeLabel: string;
  effectiveGradeLabel: string;
  effectiveEngineeringGrade?: FinishGrade;
  hasSiteDifficultyCap: boolean;
  subtotalBeforeIva: number;
  ivaRate: number;
  ivaAmount: number;
  totalWithIva: number;
  /** Alias del total estimado con IVA (punto medio). */
  baseMidpoint: number;
  rangeMinSinIva: number;
  rangeMaxSinIva: number;
  /** Rango simétrico (−15% / +15%) con IVA incluido. */
  rangeMin: number;
  rangeMax: number;
  estimatedWeeks: number;
  detectedZone: GeotechZone;
  municipalityLabel: string;
  structuralWeightApplied: number;
  ivaExemptionNote?: string;
  scopeDisclaimer?: string;
  breakdown: {
    baseConstruction: number;
    geotechAdjustment: number;
    edomexAdjustment: number;
    siteAndLogisticsAdjustment: number;
    designPhasesTotal: number;
    percentageExtrasTotal: number;
    urgencyAdjustment: number;
    subtotalBeforeIva: number;
    ivaAmount: number;
    totalWithIva: number;
  };
  leadScoring: {
    score: number;
    priority: LeadPriority;
    signals: string[];
  };
  whatsappUrl: string;
}

export interface QuotePdfBrandInfo {
  brandName: string;
  tagline: string;
  logoPath?: string;
  coverage: string;
  phoneDisplay?: string;
  email?: string;
}
