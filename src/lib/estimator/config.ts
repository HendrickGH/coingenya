import type { IconName } from "@/components/atoms/Icon";
import type {
  AccessLogistics,
  ExtraServiceId,
  FinishGrade,
  GeotechZone,
  PlansStatus,
  ProjectSubtypeId,
  QuoteFormState,
  SectorId,
  SiteCondition,
  StartTimeline,
  TenureStatus,
  UrgencyLevel,
} from "./types";

export interface SubtypeConfig {
  id: ProjectSubtypeId;
  sector: SectorId;
  label: string;
  description: string;
  baseRateM2: number;
  structuralWeight: number;
  weeksPer100M2: number;
  icon: IconName;
}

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
  { id: "terreno_plano", label: "Terreno plano / libre" },
  { id: "obra_gris", label: "Obra gris existente" },
  { id: "demolicion_parcial", label: "Requiere demolición parcial" },
  { id: "inmueble_operacion", label: "Inmueble habitado / en operación" },
];

export const ACCESS_LOGISTICS_OPTIONS: OptionMeta<AccessLogistics>[] = [
  { id: "normal_diurno", label: "Acceso normal diurno" },
  { id: "calle_estrecha", label: "Calle estrecha / acarreo manual" },
  {
    id: "plaza_torre_nocturno",
    label: "Torre / Plaza comercial / Horario nocturno",
  },
];

export const FINISH_GRADE_OPTIONS: OptionMeta<FinishGrade>[] = [
  {
    id: "estandar",
    label: "Estándar",
    description: "Materiales comerciales durables y funcionales.",
  },
  {
    id: "plus",
    label: "Plus / Media-Alta",
    description:
      "Porcelanatos gran formato, carpintería a medida y cancelería superior.",
  },
  {
    id: "premium",
    label: "Premium / Lujo",
    description:
      "Piedras naturales, maderas finas, iluminación arquitectónica y automatización.",
  },
];

export const URGENCY_OPTIONS: OptionMeta<UrgencyLevel>[] = [
  { id: "normal", label: "Plazo estándar de obra" },
  { id: "fast_track", label: "Ejecución acelerada (Fast-Track)" },
];

export const TENURE_OPTIONS: OptionMeta<TenureStatus>[] = [
  { id: "propietario", label: "Ya soy propietario" },
  { id: "contrato_renta", label: "Tengo contrato firmado" },
  { id: "buscando_evaluando", label: "Apenas estoy evaluando opciones" },
];

export const TIMELINE_OPTIONS: OptionMeta<StartTimeline>[] = [
  { id: "inmediato_30d", label: "En menos de 30 días" },
  { id: "1_a_3_meses", label: "De 1 a 3 meses" },
  { id: "3_a_6_meses", label: "De 3 a 6 meses" },
  { id: "solo_explorando", label: "Solo estoy cotizando por ahora" },
];

export const PLANS_STATUS_OPTIONS: OptionMeta<PlansStatus>[] = [
  { id: "completos", label: "Sí, planos completos" },
  { id: "boceto", label: "Solo boceto o medidas" },
  { id: "sin_planos", label: "No, requiero diseño" },
];

export const COINGENYA_CONFIG = {
  rangeSpread: {
    minFactor: 0.8,
    maxFactor: 1.25,
  },

  subtypes: {
    res_nueva: {
      id: "res_nueva",
      sector: "residencial",
      label: "Obra Nueva Residencial",
      description: "Construcción de casa habitación desde cero sobre terreno.",
      baseRateM2: 18500,
      structuralWeight: 0.42,
      weeksPer100M2: 14,
      icon: "home",
    },
    res_ampliacion: {
      id: "res_ampliacion",
      sector: "residencial",
      label: "Ampliación Estructural",
      description: "Crecimiento vertical de niveles o expansión horizontal.",
      baseRateM2: 16200,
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
      baseRateM2: 13800,
      structuralWeight: 0.15,
      weeksPer100M2: 10,
      icon: "hammer",
    },
    res_remodelacion_parcial: {
      id: "res_remodelacion_parcial",
      sector: "residencial",
      label: "Remodelación Parcial",
      description:
        "Renovación estética de acabados sin intervención estructural.",
      baseRateM2: 7900,
      structuralWeight: 0.0,
      weeksPer100M2: 5,
      icon: "paint-roller",
    },
    corp_oficinas: {
      id: "corp_oficinas",
      sector: "corporativo",
      label: "Oficinas Corporativas",
      description:
        "Adecuación (fit-out) sobre obra gris, cancelería, voz/datos y plafones.",
      baseRateM2: 15400,
      structuralWeight: 0.08,
      weeksPer100M2: 8,
      icon: "building-2",
    },
    com_local: {
      id: "com_local",
      sector: "corporativo",
      label: "Local Comercial / Retail",
      description:
        "Acondicionamiento de punto de venta, fachada e iluminación.",
      baseRateM2: 14600,
      structuralWeight: 0.1,
      weeksPer100M2: 7,
      icon: "store",
    },
    com_restaurante: {
      id: "com_restaurante",
      sector: "corporativo",
      label: "Restaurante / Alimentos",
      description:
        "Área de comensales, cocina industrial, extracción y trampa de grasa.",
      baseRateM2: 19800,
      structuralWeight: 0.12,
      weeksPer100M2: 10,
      icon: "utensils",
    },
    salud_clinica: {
      id: "salud_clinica",
      sector: "corporativo",
      label: "Clínica / Consultorio",
      description:
        "Adecuación sanitaria, instalaciones especiales y divisiones acústicas.",
      baseRateM2: 17500,
      structuralWeight: 0.1,
      weeksPer100M2: 9,
      icon: "stethoscope",
    },
    civil_general: {
      id: "civil_general",
      sector: "civil",
      label: "Obra Civil",
      description:
        "Cimentaciones, muros de contención, bardeos y urbanización básica.",
      baseRateM2: 9500,
      structuralWeight: 0.65,
      weeksPer100M2: 8,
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
    geotech: {
      ZONA_I_LOMAS: 1.0,
      ZONA_II_TRANSICION: 1.08,
      ZONA_III_LACUSTRE: 1.22,
      EDOMEX_CONURBADO: 1.04,
    } satisfies Record<GeotechZone, number>,

    finishGrade: {
      estandar: 1.0,
      plus: 1.25,
      premium: 1.55,
    } satisfies Record<FinishGrade, number>,

    siteCondition: {
      terreno_plano: 1.0,
      obra_gris: 0.92,
      demolicion_parcial: 1.15,
      inmueble_operacion: 1.18,
    } satisfies Record<SiteCondition, number>,

    accessLogistics: {
      normal_diurno: 1.0,
      calle_estrecha: 1.1,
      plaza_torre_nocturno: 1.24,
    } satisfies Record<AccessLogistics, number>,

    urgency: {
      normal: 1.0,
      fast_track: 1.15,
    } satisfies Record<UrgencyLevel, number>,

    basementPenalty: 0.18,
    extraLevelPenalty: 0.035,
  },

  extras: {
    proyecto_ejecutivo: {
      label: "Proyecto Ejecutivo y Cálculo Estructural",
      description:
        "Planos arquitectónicos, estructurales e ingenierías MEP listos para obra.",
      pct: 0.08,
      minAmount: 45000,
    },
    gestoria_dro: {
      label: "Gestoría, Licencias y Firma de DRO",
      description:
        "Trámite de Manifestación de Construcción / Aviso y responsiva técnica.",
      pct: 0.04,
      minAmount: 35000,
    },
    instalaciones_especiales: {
      label: "Instalaciones Especiales",
      description:
        "Aire acondicionado (HVAC), sistema contra incendios o extracción comercial.",
      pct: 0.14,
      minAmount: 40000,
    },
  } satisfies Record<
    ExtraServiceId,
    { label: string; description: string; pct: number; minAmount: number }
  >,
} as const;

export const INITIAL_QUOTE_STATE: QuoteFormState = {
  currentStep: 1,
  sector: "residencial",
  subtype: "res_nueva",
  municipalityKey: "benito_juarez",
  postalCode: "",
  areaM2: 240,
  levels: 2,
  hasBasement: false,
  siteCondition: "terreno_plano",
  accessLogistics: "normal_diurno",
  finishGrade: "plus",
  extras: [],
  urgency: "normal",
  tenure: "propietario",
  timeline: "1_a_3_meses",
  plansStatus: "boceto",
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
