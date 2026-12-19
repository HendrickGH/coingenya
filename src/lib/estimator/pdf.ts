import type { jsPDF } from "jspdf";
import {
  ACCESS_LOGISTICS_OPTIONS,
  BUDGET_STATUS_OPTIONS,
  COINGENYA_CONFIG,
  GEOTECH_ZONE_LABELS,
  PLANS_STATUS_OPTIONS,
  SECTOR_OPTIONS,
  SITE_CONDITION_OPTIONS,
  TENURE_OPTIONS,
  TIMELINE_OPTIONS,
  getFinishGradeLabel,
  isDesignPhaseId,
  isPercentageExtraId,
} from "./config";
import { formatCurrencyMXN } from "./engine";
import type {
  EstimateOutput,
  QuoteFormState,
  QuotePdfBrandInfo,
} from "./types";

type Rgb = readonly [number, number, number];

const PALETTE = {
  navy: [14, 30, 82] as Rgb,
  navySoft: [238, 242, 250] as Rgb,
  bronze: [116, 91, 50] as Rgb,
  champagne: [212, 196, 168] as Rgb,
  ink: [24, 26, 29] as Rgb,
  muted: [78, 81, 88] as Rgb,
  ivory: [247, 246, 242] as Rgb,
  bone: [238, 237, 233] as Rgb,
  boneLine: [220, 217, 208] as Rgb,
  white: [255, 255, 255] as Rgb,
} as const;

const PAGE_W = 215.9; // US Letter width (mm)
const PAGE_H = 279.4; // US Letter height (mm)
const MARGIN_X = 14;
const CONTENT_W = PAGE_W - MARGIN_X * 2; // 187.9 mm
const FOOTER_TOP = PAGE_H - 18.5;
const MAX_BODY_Y = FOOTER_TOP - 4;

const DEFAULT_BRAND: QuotePdfBrandInfo = {
  brandName: "COINGENYA",
  tagline: "Construcción · Ingeniería · Arquitectura",
  coverage: "Ciudad de México y Zona Metropolitana (ZMVM).",
};

const DEFAULT_NOTICE =
  "Este cálculo sirve como filtro inicial de viabilidad e inversión (-15% / +15% + 16% IVA); el presupuesto cerrado se emite tras visita técnica, levantamiento y revisión estructural en oficina.";

export interface QuotePdfOptions {
  brand?: QuotePdfBrandInfo;
  estimatorNotice?: string;
  logoDataUrl?: string;
  issuedAt?: Date;
  folio?: string;
}

/**
 * Normaliza caracteres fuera del rango WinAnsiEncoding usado por Helvetica en jsPDF
 * para evitar glifos rotos (por ejemplo, el signo menos tipográfico U+2212).
 */
function pdfText(value: string): string {
  return value
    .replaceAll("\u2212", "-")
    .replaceAll("\u2018", "'")
    .replaceAll("\u2019", "'")
    .replaceAll("\u201c", '"')
    .replaceAll("\u201d", '"')
    .replaceAll("\u2026", "...")
    .replace(/[\u00a0\u202f]/g, " ");
}

function getOptionLabel<T extends string>(
  options: Array<{ id: T; label: string }>,
  id: T,
): string {
  return options.find((item) => item.id === id)?.label ?? id;
}

function formatDateEsMx(date: Date): string {
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatDateCompact(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildFolio(
  state: QuoteFormState,
  result: EstimateOutput,
  issuedAt: Date,
): string {
  const seed = [
    state.fullName.trim(),
    state.subtype,
    state.subtypeVariant ?? "",
    state.municipalityKey,
    String(state.areaM2),
    String(result.totalWithIva),
  ].join("|");

  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const code = (hash % 10000).toString().padStart(4, "0");
  return `CGY-${formatDateCompact(issuedAt)}-${code}`;
}

export function buildQuotePdfFilename(
  state: QuoteFormState,
  issuedAt: Date = new Date(),
): string {
  const clientSlug = slugify(state.fullName).slice(0, 28) || "cliente";
  const subtypeSlug = slugify(state.subtypeVariant ?? state.subtype);
  return `cotizacion-coingenya-${clientSlug}-${subtypeSlug}-${state.areaM2}m2-${formatDateCompact(issuedAt)}.pdf`;
}

function formatPhoneMx(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) {
    return `${digits.slice(0, 2)} ${digits.slice(2, 6)} ${digits.slice(6)}`;
  }
  return raw.trim();
}

function setTextColor(doc: jsPDF, rgb: Rgb): void {
  doc.setTextColor(rgb[0], rgb[1], rgb[2]);
}

function setFillColor(doc: jsPDF, rgb: Rgb): void {
  doc.setFillColor(rgb[0], rgb[1], rgb[2]);
}

function setDrawColor(doc: jsPDF, rgb: Rgb): void {
  doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
}

function formatSiteAndLogisticsDetail(
  state: QuoteFormState,
  result: EstimateOutput,
): string {
  const triggers: string[] = [];
  if (state.hasBasement) triggers.push("sótano / excavación");
  if (state.hasSteepSlope) triggers.push("desnivel pronunciado");
  if (state.siteCondition === "demolicion_parcial") {
    triggers.push("demolición previa");
  }

  const parts: string[] = [];
  if (result.hasSiteDifficultyCap) {
    parts.push(`Tope único +8% (${triggers.join(", ")})`);
  }
  if (state.accessLogistics === "restringido") {
    parts.push("Logística restringida (+20%)");
  } else if (!result.hasSiteDifficultyCap) {
    parts.push("Acceso normal diurno (sin recargo)");
  }
  return parts.join(" · ");
}

interface BreakdownRow {
  concept: string;
  detail: string;
  amount: string;
  emphasis?: "normal" | "subtotal" | "iva" | "total";
}

function buildBreakdownRows(
  state: QuoteFormState,
  result: EstimateOutput,
): BreakdownRow[] {
  const rows: BreakdownRow[] = [
    {
      concept: "Construcción base",
      detail: `${state.areaM2.toLocaleString("es-MX")} m² × ${formatCurrencyMXN(result.appliedUnitRateM2)}/m² (precio de venta)`,
      amount: formatCurrencyMXN(result.breakdown.baseConstruction),
    },
  ];

  if (result.detectedZone === "EDOMEX_CONURBADO") {
    rows.push({
      concept: "Ajuste regional Edomex",
      detail: "Municipio conurbado (+1% general sobre obra base)",
      amount: formatCurrencyMXN(result.breakdown.edomexAdjustment),
    });
  } else if (result.breakdown.geotechAdjustment > 0) {
    const zonePct = Math.round(
      (COINGENYA_CONFIG.multipliers.geotech[result.detectedZone] - 1) * 100,
    );
    const weightPct = Math.round(result.structuralWeightApplied * 100);
    rows.push({
      concept: "Ajuste geotécnico CDMX",
      detail: `${GEOTECH_ZONE_LABELS[result.detectedZone]} (+${zonePct}% × ${weightPct}% peso estructural)`,
      amount: formatCurrencyMXN(result.breakdown.geotechAdjustment),
    });
  }

  rows.push({
    concept: result.hasSiteDifficultyCap
      ? "Sitio y logística de acceso"
      : "Logística de acceso",
    detail: formatSiteAndLogisticsDetail(state, result),
    amount: formatCurrencyMXN(result.breakdown.siteAndLogisticsAdjustment),
  });

  const selectedDesignPhases = state.extras.filter(isDesignPhaseId);
  if (selectedDesignPhases.length > 0 && result.effectiveEngineeringGrade) {
    const engGrade = result.effectiveEngineeringGrade;
    const engGradeLabel = getFinishGradeLabel(engGrade);
    for (const phaseId of selectedDesignPhases) {
      const cfg = COINGENYA_CONFIG.designPhases[phaseId];
      const rate = cfg.ratesByGrade[engGrade];
      rows.push({
        concept: cfg.label,
        detail: `${state.areaM2.toLocaleString("es-MX")} m² × ${formatCurrencyMXN(rate)}/m² (gama ${engGradeLabel})`,
        amount: formatCurrencyMXN(Math.round(state.areaM2 * rate)),
      });
    }
  }

  const adjustedConstruction =
    result.breakdown.baseConstruction +
    result.breakdown.geotechAdjustment +
    result.breakdown.edomexAdjustment +
    result.breakdown.siteAndLogisticsAdjustment;

  const selectedPctExtras = state.extras.filter(isPercentageExtraId);
  for (const extraId of selectedPctExtras) {
    const cfg = COINGENYA_CONFIG.extras[extraId];
    const pctLabel = `${Math.round(cfg.pct * 100)}%`;
    rows.push({
      concept: cfg.label,
      detail: `${pctLabel} sobre obra ajustada (${formatCurrencyMXN(adjustedConstruction)})`,
      amount: formatCurrencyMXN(Math.round(adjustedConstruction * cfg.pct)),
    });
  }

  if (state.urgency === "fast_track") {
    rows.push({
      concept: "Ejecución acelerada (Fast-Track)",
      detail: "-20% en plazo estimado · 0% recargo paramétrico",
      amount: formatCurrencyMXN(result.breakdown.urgencyAdjustment),
    });
  }

  rows.push(
    {
      concept: "Subtotal antes de IVA",
      detail: "Base paramétrica neta",
      amount: `${formatCurrencyMXN(result.subtotalBeforeIva)} MXN`,
      emphasis: "subtotal",
    },
    {
      concept: `IVA (${Math.round(result.ivaRate * 100)}%)`,
      detail: result.ivaExemptionNote
        ? "Referencial; validar posible exención fiscal"
        : "Impuesto al Valor Agregado estándar",
      amount: `${formatCurrencyMXN(result.ivaAmount)} MXN`,
      emphasis: "iva",
    },
    {
      concept: "Total estimado con IVA (punto medio)",
      detail: "Referencia central del rango -15% / +15%",
      amount: `${formatCurrencyMXN(result.totalWithIva)} MXN`,
      emphasis: "total",
    },
  );

  return rows;
}

interface KeyValuePair {
  label: string;
  value: string;
}

function measureCardHeight(
  doc: jsPDF,
  entries: KeyValuePair[],
  cardW: number,
  labelW: number,
): number {
  const valueW = cardW - labelW - 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);

  let h = 9.5; // Header strip inside card
  for (const entry of entries) {
    const lines = doc.splitTextToSize(pdfText(entry.value), valueW) as string[];
    h += Math.max(1, lines.length) * 3.3 + 1.45;
  }
  return h + 2;
}

function drawKeyValueCard(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  entries: KeyValuePair[],
  labelW: number,
): void {
  setFillColor(doc, PALETTE.ivory);
  setDrawColor(doc, PALETTE.boneLine);
  doc.setLineWidth(0.25);
  doc.rect(x, y, w, h, "FD");

  // Subtle bronze top hairline inside card
  setFillColor(doc, PALETTE.bronze);
  doc.rect(x, y, w, 0.7, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  setTextColor(doc, PALETTE.navy);
  doc.text(pdfText(title.toUpperCase()), x + 3.5, y + 5.6);

  setDrawColor(doc, PALETTE.boneLine);
  doc.setLineWidth(0.2);
  doc.line(x + 3.5, y + 7.2, x + w - 3.5, y + 7.2);

  const valueX = x + labelW + 3.5;
  const valueW = w - labelW - 7;
  let cy = y + 11.1;

  for (const entry of entries) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    setTextColor(doc, PALETTE.muted);
    doc.text(pdfText(entry.label), x + 3.5, cy);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    setTextColor(doc, PALETTE.ink);
    const lines = doc.splitTextToSize(pdfText(entry.value), valueW) as string[];
    doc.text(lines, valueX, cy);

    cy += Math.max(1, lines.length) * 3.3 + 1.45;
  }
}

function drawCallout(
  doc: jsPDF,
  x: number,
  y: number,
  w: number,
  label: string,
  body: string,
  accent: Rgb,
  bg: Rgb,
): number {
  const innerW = w - 8;
  const fullText = pdfText(label ? `${label} ${body}` : body);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  const lines = doc.splitTextToSize(fullText, innerW) as string[];
  const h = lines.length * 3.2 + 4.8;

  setFillColor(doc, bg);
  doc.rect(x, y, w, h, "F");

  setFillColor(doc, accent);
  doc.rect(x, y, 1.1, h, "F");

  setTextColor(doc, PALETTE.ink);
  doc.text(lines, x + 4.5, y + 4.1);
  return h;
}

function drawFooter(
  doc: jsPDF,
  brand: QuotePdfBrandInfo,
  folio: string,
  pageNumber: number,
  pageCount: number,
): void {
  const y = FOOTER_TOP;
  setDrawColor(doc, PALETTE.boneLine);
  doc.setLineWidth(0.25);
  doc.line(MARGIN_X, y, PAGE_W - MARGIN_X, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  setTextColor(doc, PALETTE.navy);
  doc.text(pdfText(`${brand.brandName} · ${brand.tagline}`), MARGIN_X, y + 4.8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.6);
  setTextColor(doc, PALETTE.muted);
  doc.text(
    pdfText(`Folio ${folio} · Página ${pageNumber} de ${pageCount}`),
    PAGE_W - MARGIN_X,
    y + 4.8,
    { align: "right" },
  );

  const directContact = [brand.phoneDisplay, brand.email]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" · ");

  if (directContact) {
    doc.text(pdfText(directContact), MARGIN_X, y + 8.6);
  }
  doc.text(
    pdfText(
      "Estimación paramétrica referencial — No constituye contrato ni precio alzado.",
    ),
    PAGE_W - MARGIN_X,
    y + 8.6,
    { align: "right" },
  );

  if (brand.coverage.trim()) {
    doc.setFontSize(6.3);
    doc.text(pdfText(brand.coverage.trim()), MARGIN_X, y + 12.2);
  }
}

/**
 * Construye el documento PDF institucional de la estimación paramétrica.
 * Reutilizable tanto en navegador (vía `downloadQuotePdf`) como en Node.
 */
export function createQuotePdfDocument(
  JsPDFCtor: typeof jsPDF,
  state: QuoteFormState,
  result: EstimateOutput,
  options: QuotePdfOptions = {},
): jsPDF {
  const brand = options.brand ?? DEFAULT_BRAND;
  const issuedAt = options.issuedAt ?? new Date();
  const folio = options.folio ?? buildFolio(state, result, issuedAt);
  const notice = options.estimatorNotice?.trim() || DEFAULT_NOTICE;

  const doc = new JsPDFCtor({
    orientation: "portrait",
    unit: "mm",
    format: "letter",
    compress: true,
  });

  doc.setProperties({
    title: pdfText(`Cotización Paramétrica ${folio} — ${brand.brandName}`),
    subject: pdfText(result.effectiveSubtypeLabel),
    author: pdfText(brand.brandName),
    creator: pdfText(`${brand.brandName} — Cotizador Paramétrico ZMVM`),
  });

  const drawTopStripe = () => {
    setFillColor(doc, PALETTE.navy);
    doc.rect(0, 0, PAGE_W, 3.2, "F");
    setFillColor(doc, PALETTE.bronze);
    doc.rect(0, 3.2, PAGE_W, 0.7, "F");
  };

  let y = 0;
  const startNewPage = () => {
    doc.addPage("letter", "portrait");
    drawTopStripe();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    setTextColor(doc, PALETTE.navy);
    doc.text(pdfText(`${brand.brandName} · CONTINUACIÓN`), MARGIN_X, 11.5);
    doc.setFont("helvetica", "normal");
    setTextColor(doc, PALETTE.muted);
    doc.text(pdfText(`Folio ${folio}`), PAGE_W - MARGIN_X, 11.5, {
      align: "right",
    });
    setDrawColor(doc, PALETTE.boneLine);
    doc.setLineWidth(0.25);
    doc.line(MARGIN_X, 14, PAGE_W - MARGIN_X, 14);
    y = 20;
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > MAX_BODY_Y) {
      startNewPage();
    }
  };

  // --- Página 1: Encabezado institucional ---
  drawTopStripe();

  let logoDrawn = false;
  if (options.logoDataUrl) {
    try {
      const logoH = 14;
      const logoW = logoH * (166 / 127);
      doc.addImage(options.logoDataUrl, "PNG", MARGIN_X, 9, logoW, logoH);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      setTextColor(doc, PALETTE.muted);
      doc.text(pdfText(brand.tagline), MARGIN_X, 26.2);
      logoDrawn = true;
    } catch {
      logoDrawn = false;
    }
  }

  if (!logoDrawn) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    setTextColor(doc, PALETTE.navy);
    doc.text(pdfText(brand.brandName), MARGIN_X, 16.5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    setTextColor(doc, PALETTE.muted);
    doc.text(pdfText(brand.tagline), MARGIN_X, 21.5);
  }

  // Bloque derecho: título + folio + fecha
  const rightX = PAGE_W - MARGIN_X;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  setTextColor(doc, PALETTE.bronze);
  doc.text(
    pdfText("COTIZACIÓN PARAMÉTRICA PRELIMINAR"),
    rightX,
    11.5,
    { align: "right" },
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  setTextColor(doc, PALETTE.ink);
  doc.text(pdfText(`Folio: ${folio}`), rightX, 17, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  setTextColor(doc, PALETTE.muted);
  doc.text(pdfText(`Emisión: ${formatDateEsMx(issuedAt)}`), rightX, 21.8, {
    align: "right",
  });
  doc.text(
    pdfText("Vigencia referencial: 15 días naturales"),
    rightX,
    25.8,
    { align: "right" },
  );

  setDrawColor(doc, PALETTE.boneLine);
  doc.setLineWidth(0.3);
  doc.line(MARGIN_X, 29, rightX, 29);
  y = 33.5;

  // --- Banda destacada: Rango de inversión ---
  const heroH = 26.5;
  setFillColor(doc, PALETTE.navy);
  doc.rect(MARGIN_X, y, CONTENT_W, heroH, "F");

  // Detalle fino bronce al pie de la banda
  setFillColor(doc, PALETTE.bronze);
  doc.rect(MARGIN_X, y + heroH - 0.9, CONTENT_W, 0.9, "F");

  const metaColX = MARGIN_X + CONTENT_W - 46;
  setDrawColor(doc, [50, 68, 122]);
  doc.setLineWidth(0.25);
  doc.line(metaColX - 4, y + 4.5, metaColX - 4, y + heroH - 4.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  setTextColor(doc, PALETTE.champagne);
  doc.text(
    pdfText("INVERSIÓN PARAMÉTRICA REFERENCIAL  ·  RANGO -15% / +15%  ·  CON IVA"),
    MARGIN_X + 6,
    y + 7.2,
  );

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17.5);
  setTextColor(doc, PALETTE.white);
  doc.text(
    pdfText(
      `${formatCurrencyMXN(result.rangeMin)} – ${formatCurrencyMXN(result.rangeMax)} MXN`,
    ),
    MARGIN_X + 6,
    y + 16.2,
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  setTextColor(doc, [222, 228, 244]);
  doc.text(
    pdfText(
      `Equivalente sin IVA: ${formatCurrencyMXN(result.rangeMinSinIva)} – ${formatCurrencyMXN(result.rangeMaxSinIva)} MXN`,
    ),
    MARGIN_X + 6,
    y + 21.8,
  );

  // Columna derecha de la banda hero: Plazo y Ritmo
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.6);
  setTextColor(doc, PALETTE.champagne);
  doc.text(pdfText("PLAZO ESTIMADO"), metaColX, y + 7.2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  setTextColor(doc, PALETTE.white);
  doc.text(pdfText(`${result.estimatedWeeks} semanas`), metaColX, y + 14.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.1);
  setTextColor(doc, [222, 228, 244]);
  doc.text(
    pdfText(
      state.urgency === "fast_track"
        ? "Ritmo: Fast-Track (-20% plazo)"
        : "Ritmo: Estándar de obra",
    ),
    metaColX,
    y + 20.4,
  );
  y += heroH + 5;

  // --- Dos columnas: Cliente y Parámetros del Proyecto ---
  const gap = 5;
  const colW = (CONTENT_W - gap) / 2;

  const clientEntries: KeyValuePair[] = [
    { label: "Nombre", value: state.fullName.trim() },
    { label: "WhatsApp", value: formatPhoneMx(state.phone) },
    { label: "Correo", value: state.email.trim() },
    {
      label: "Inmueble",
      value: getOptionLabel(TENURE_OPTIONS, state.tenure),
    },
    {
      label: "Inicio",
      value: getOptionLabel(TIMELINE_OPTIONS, state.timeline),
    },
    {
      label: "Planos",
      value: getOptionLabel(PLANS_STATUS_OPTIONS, state.plansStatus),
    },
    {
      label: "Presupuesto",
      value: getOptionLabel(BUDGET_STATUS_OPTIONS, state.budgetStatus),
    },
  ];

  const locationValue = state.postalCode.trim()
    ? `${result.municipalityLabel} · CP ${state.postalCode.trim()}`
    : result.municipalityLabel;

  const levelsValue = `${state.levels} ${state.levels === 1 ? "nivel" : "niveles"}${
    state.hasBasement ? " + sótano" : ""
  }`;

  const siteExtras = [
    getOptionLabel(SITE_CONDITION_OPTIONS, state.siteCondition),
    state.hasSteepSlope ? "Desnivel pronunciado" : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const projectEntries: KeyValuePair[] = [
    {
      label: "Sector",
      value: getOptionLabel(SECTOR_OPTIONS, state.sector),
    },
    { label: "Tipo de obra", value: result.effectiveSubtypeLabel },
    {
      label: "Gama",
      value: result.effectiveEngineeringGrade
        ? `${result.effectiveGradeLabel} (Diseño: ${getFinishGradeLabel(result.effectiveEngineeringGrade)})`
        : result.effectiveGradeLabel,
    },
    { label: "Ubicación", value: locationValue },
    { label: "Zona suelo", value: GEOTECH_ZONE_LABELS[result.detectedZone] },
    {
      label: "Superficie",
      value: `${state.areaM2.toLocaleString("es-MX")} m² · ${levelsValue}`,
    },
    { label: "Sitio", value: siteExtras },
    {
      label: "Logística",
      value: getOptionLabel(ACCESS_LOGISTICS_OPTIONS, state.accessLogistics),
    },
  ];

  const leftH = measureCardHeight(doc, clientEntries, colW, 21);
  const rightH = measureCardHeight(doc, projectEntries, colW, 21);
  const cardH = Math.max(leftH, rightH);

  drawKeyValueCard(
    doc,
    MARGIN_X,
    y,
    colW,
    cardH,
    "Datos del Cliente",
    clientEntries,
    21,
  );
  drawKeyValueCard(
    doc,
    MARGIN_X + colW + gap,
    y,
    colW,
    cardH,
    "Parámetros del Proyecto",
    projectEntries,
    21,
  );
  y += cardH + 6;

  // --- Desglose Paramétrico Preliminar ---
  ensureSpace(24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.2);
  setTextColor(doc, PALETTE.navy);
  doc.text(pdfText("DESGLOSE PARAMÉTRICO PRELIMINAR"), MARGIN_X, y + 2.8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  setTextColor(doc, PALETTE.muted);
  doc.text(pdfText("Cifras en pesos mexicanos (MXN)"), rightX, y + 2.8, {
    align: "right",
  });
  y += 4.6;

  const colConceptW = 58;
  const colAmountW = 36;
  const colDetailW = CONTENT_W - colConceptW - colAmountW;
  const detailX = MARGIN_X + colConceptW;
  const amountRightX = rightX - 3;

  const drawTableHeader = () => {
    setFillColor(doc, PALETTE.navy);
    doc.rect(MARGIN_X, y, CONTENT_W, 6.8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.7);
    setTextColor(doc, PALETTE.white);
    doc.text(pdfText("CONCEPTO"), MARGIN_X + 3, y + 4.5);
    doc.text(pdfText("BASE DE CÁLCULO / DETALLE"), detailX + 2, y + 4.5);
    doc.text(pdfText("IMPORTE (MXN)"), amountRightX, y + 4.5, { align: "right" });
    y += 6.8;
  };

  drawTableHeader();

  const rows = buildBreakdownRows(state, result);
  rows.forEach((row, index) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.9);
    const conceptLines = doc.splitTextToSize(
      pdfText(row.concept),
      colConceptW - 5,
    ) as string[];
    const detailLines = doc.splitTextToSize(
      pdfText(row.detail),
      colDetailW - 4,
    ) as string[];
    const maxLines = Math.max(conceptLines.length, detailLines.length, 1);
    const isTotal = row.emphasis === "total";
    const rowH = (isTotal ? 3.8 : 3.2) * maxLines + (isTotal ? 4.4 : 3.1);

    if (y + rowH > MAX_BODY_Y) {
      startNewPage();
      drawTableHeader();
    }

    if (row.emphasis === "total") {
      setFillColor(doc, PALETTE.bone);
      doc.rect(MARGIN_X, y, CONTENT_W, rowH, "F");
      setDrawColor(doc, PALETTE.navy);
      doc.setLineWidth(0.5);
      doc.line(MARGIN_X, y, rightX, y);
      doc.line(MARGIN_X, y + rowH, rightX, y + rowH);
    } else if (row.emphasis === "subtotal") {
      setFillColor(doc, PALETTE.navySoft);
      doc.rect(MARGIN_X, y, CONTENT_W, rowH, "F");
      setDrawColor(doc, PALETTE.boneLine);
      doc.setLineWidth(0.25);
      doc.line(MARGIN_X, y, rightX, y);
    } else if (row.emphasis === "iva") {
      setFillColor(doc, PALETTE.white);
      doc.rect(MARGIN_X, y, CONTENT_W, rowH, "F");
      setDrawColor(doc, PALETTE.boneLine);
      doc.setLineWidth(0.18);
      doc.line(MARGIN_X, y, rightX, y);
    } else {
      setFillColor(doc, index % 2 === 0 ? PALETTE.white : PALETTE.ivory);
      doc.rect(MARGIN_X, y, CONTENT_W, rowH, "F");
      setDrawColor(doc, PALETTE.boneLine);
      doc.setLineWidth(0.18);
      doc.line(MARGIN_X, y + rowH, rightX, y + rowH);
    }

    const textY = y + (isTotal ? 4.9 : 4.1);

    doc.setFont(
      "helvetica",
      isTotal || row.emphasis === "subtotal" ? "bold" : "normal",
    );
    doc.setFontSize(isTotal ? 8.1 : 7.3);
    setTextColor(
      doc,
      isTotal ? PALETTE.navy : row.emphasis === "iva" ? PALETTE.muted : PALETTE.ink,
    );
    doc.text(conceptLines, MARGIN_X + 3, textY);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.9);
    setTextColor(doc, PALETTE.muted);
    doc.text(detailLines, detailX + 2, textY);

    doc.setFont(
      "helvetica",
      isTotal || row.emphasis === "subtotal" ? "bold" : "normal",
    );
    doc.setFontSize(isTotal ? 8.4 : 7.4);
    setTextColor(doc, isTotal ? PALETTE.navy : PALETTE.ink);
    doc.text(pdfText(row.amount), amountRightX, textY, { align: "right" });

    y += rowH;
  });

  // Borde exterior de la tabla si se quedó en una sola sección visual
  y += 2.2;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  setTextColor(doc, PALETTE.muted);
  doc.text(
    pdfText(
      `Nota: Las tarifas por m² corresponden a precio de venta al cliente (ya incluyen indirectos, financiamiento y utilidad).`,
    ),
    MARGIN_X,
    y + 2.2,
  );
  y += 6.2;

  // --- Notas del cliente ---
  if (state.notes && state.notes.trim().length > 0) {
    const cleanNotes = pdfText(state.notes.trim());
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    const noteLines = doc.splitTextToSize(cleanNotes, CONTENT_W - 8) as string[];
    const boxH = noteLines.length * 3.3 + 8.5;
    ensureSpace(boxH + 3);

    setFillColor(doc, PALETTE.ivory);
    setDrawColor(doc, PALETTE.boneLine);
    doc.setLineWidth(0.25);
    doc.rect(MARGIN_X, y, CONTENT_W, boxH, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.8);
    setTextColor(doc, PALETTE.navy);
    doc.text(pdfText("COMENTARIOS DEL PROYECTO"), MARGIN_X + 3.5, y + 4.8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    setTextColor(doc, PALETTE.ink);
    doc.text(noteLines, MARGIN_X + 3.5, y + 8.8);
    y += boxH + 4;
  }

  // --- Avisos fiscales, de alcance y nota Beta ---
  if (result.ivaExemptionNote) {
    const hEstimate = 14;
    ensureSpace(hEstimate);
    const drawn = drawCallout(
      doc,
      MARGIN_X,
      y,
      CONTENT_W,
      "",
      result.ivaExemptionNote,
      PALETTE.navy,
      PALETTE.navySoft,
    );
    y += drawn + 2.8;
  }

  if (result.scopeDisclaimer) {
    const hEstimate = 12;
    ensureSpace(hEstimate);
    const drawn = drawCallout(
      doc,
      MARGIN_X,
      y,
      CONTENT_W,
      "Alcance de la tarifa:",
      result.scopeDisclaimer,
      PALETTE.bronze,
      PALETTE.bone,
    );
    y += drawn + 2.8;
  }

  ensureSpace(16);
  const drawnNotice = drawCallout(
    doc,
    MARGIN_X,
    y,
    CONTENT_W,
    "Alcance preliminar (Versión Beta):",
    notice,
    PALETTE.bronze,
    PALETTE.bone,
  );
  y += drawnNotice + 2;

  // --- Pies de página en todas las páginas ---
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p += 1) {
    doc.setPage(p);
    drawFooter(doc, brand, folio, p, pageCount);
  }

  return doc;
}

async function fetchImageAsDataUrl(path: string): Promise<string | undefined> {
  try {
    const response = await fetch(path);
    if (!response.ok) return undefined;
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Invalid image data URL"));
      };
      reader.onerror = () => reject(reader.error ?? new Error("FileReader failed"));
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

/**
 * Carga `jspdf` bajo demanda en navegador y dispara la descarga directa del PDF.
 */
export async function downloadQuotePdf(
  state: QuoteFormState,
  result: EstimateOutput,
  options: QuotePdfOptions = {},
): Promise<string> {
  const { jsPDF: JsPDFCtor } = await import("jspdf");
  const logoDataUrl =
    options.logoDataUrl ??
    (options.brand?.logoPath
      ? await fetchImageAsDataUrl(options.brand.logoPath)
      : undefined);

  const issuedAt = options.issuedAt ?? new Date();
  const doc = createQuotePdfDocument(JsPDFCtor, state, result, {
    ...options,
    logoDataUrl,
    issuedAt,
  });

  const filename = buildQuotePdfFilename(state, issuedAt);
  doc.save(filename);
  return filename;
}
