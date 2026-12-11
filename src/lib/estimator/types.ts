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

export type GeotechZone =
  | "ZONA_I_LOMAS"
  | "ZONA_II_TRANSICION"
  | "ZONA_III_LACUSTRE"
  | "EDOMEX_CONURBADO";

export type SiteCondition =
  | "terreno_plano"
  | "obra_gris"
  | "demolicion_parcial"
  | "inmueble_operacion";

export type AccessLogistics =
  | "normal_diurno"
  | "calle_estrecha"
  | "plaza_torre_nocturno";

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

export type ExtraServiceId =
  | "proyecto_ejecutivo"
  | "gestoria_dro"
  | "instalaciones_especiales";

export type LeadPriority = "CALIENTE" | "TIBIO" | "FRIO";

export type EstimatorStep = 1 | 2 | 3 | 4 | 5;

export interface QuoteFormState {
  currentStep: EstimatorStep;
  sector: SectorId;
  subtype: ProjectSubtypeId;
  municipalityKey: string;
  postalCode: string;
  areaM2: number;
  levels: number;
  hasBasement: boolean;
  siteCondition: SiteCondition;
  accessLogistics: AccessLogistics;
  finishGrade: FinishGrade;
  extras: ExtraServiceId[];
  urgency: UrgencyLevel;
  tenure: TenureStatus;
  timeline: StartTimeline;
  plansStatus: PlansStatus;
  fullName: string;
  phone: string;
  email: string;
  notes?: string;
}

export interface EstimateOutput {
  baseMidpoint: number;
  rangeMin: number;
  rangeMax: number;
  estimatedWeeks: number;
  detectedZone: GeotechZone;
  municipalityLabel: string;
  breakdown: {
    baseConstruction: number;
    geotechAdjustment: number;
    complexityAndAccess: number;
    extrasTotal: number;
    urgencyAdjustment: number;
  };
  leadScoring: {
    score: number;
    priority: LeadPriority;
    signals: string[];
  };
  whatsappUrl: string;
}
