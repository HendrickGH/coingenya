# docs/COTIZADOR.md — Reglas de Negocio del Cotizador Paramétrico

Contrato técnico y funcional del **Cotizador Dinámico Paramétrico** de **Coingenya** (citado en [AGENTS.md](../AGENTS.md)).

> [!NOTE]
> **Fuente de Calibración (`2026-12-12` / `2026-12-18`):** Tarifas y reglas alineadas con `Levantamiento Paramétrico — Cotizador Web Coingenya.csv.zip` (marca temporal `2026/12/12 12:45:39 p.m. GMT-6`), la tabla de costos por m² de diseño e ingenierías enviada por **Arq. Eric** (`2026-12-18`) y las confirmaciones explícitas de negocio documentadas abajo. Pendiente opcional futuro: resúmenes de presupuesto de Neodata (columna 28 vacía).

---

## 1. Propósito Comercial: Filtro y Pre-Calificación de Leads

El cotizador cumple tres objetivos comerciales en 5 pasos breves:

1. **Filtrar tráfico no calificado** antes de asignar horas de socios o preconstrucción (validando nombre, WhatsApp de 10 dígitos real y correo electrónico obligatorio).
2. **Entregar un rango paramétrico simétrico transparente (`-15% / +15%`)** mostrando **Subtotal sin IVA**, **IVA 16%** y **Total con IVA** (con nota aclaratoria en `res_nueva` sobre posible exención de IVA).
3. **Clasificar automáticamente al prospecto (`CALIENTE` / `TIBIO` / `FRIO`)** con las 4 señales definidas por Coingenya al enviar el payload a EmailJS y prellenar WhatsApp.

---

## 2. Arquitectura y Flujo de 5 Pasos (`src/lib/estimator/`)

```text
Paso 1: Sector, Subtipo (+ Modalidad)  ──▶  Paso 2: Ubicación ZMVM, m², Niveles y Topografía
                                                      │
                                                      ▼
Paso 5: 4 Señales + Lead Gate Obligatorio  ◀──  Paso 4: Diseño/Ingenierías (m²), Extras (%) y Fast-Track  ◀──  Paso 3: Sitio, Logística y Gama
```

- **`src/lib/estimator/types.ts`**: Contratos estrictos (`QuoteFormState`, `EstimateOutput`, `SubtypeVariantId`, `DesignPhaseId`, `PercentageExtraId`, `BudgetStatus`, etc.).
- **`src/lib/estimator/config.ts`**: Única fuente de verdad de tarifas por m², factores, reglas de negocio y helpers (`resolveBasePricing`, `getDefaultVariantForSubtype`).
- **`src/lib/estimator/engine.ts`**: Funciones puras (`validateStep`, `calculateEstimate`, `calculateLeadScore`, `buildEmailJSPayload`).
- **`src/lib/estimator/pdf.ts`**: Generador vectorial de PDF tamaño carta (`createQuotePdfDocument` / `downloadQuotePdf`) con carga bajo demanda de `jspdf` al descargar desde la pantalla de resultado.
- **`src/components/organisms/EstimatorWizard.tsx`**: Interfaz interactiva reutilizada en tres puntos:
  - Modal global disparado desde **"Cotizar Proyecto"** en el Header (`EstimatorModal.tsx`, recibiendo `estimatorNotice` desde `layout.tsx` → `SiteChrome` → `SiteHeader`).
  - Sección de cierre en Landing Page (`/` vía `ContactHub.tsx`).
  - Página dedicada de contacto (`/contacto`).

---

## 3. Reglas de Negocio y Decisiones Confirmadas (`2026-12-18`)

| Regla | Valor / Comportamiento | Justificación / Origen |
|---|---|---|
| Base de tarifas | **Precio de venta al cliente** (ya incluyen indirectos, financiamiento y utilidad). | CSV col. 02. El `25.4%` de la col. 03 es solo referencia de sobrecosto si se usara costo directo; **no se suma**. |
| Multiplicadores globales de gama | **Eliminados.** Cada subtipo residencial define tarifas directas `Estándar` / `Plus` / `Premium`. | CSV col. 13 y 14 (`n/a (ya esta explicado anteriormente)`). |
| Etiquetas en `res_remodelacion_parcial` | Se muestran como **`Estándar` (`$3,500`)**, **`Plus` (`$5,000`)** y **`Premium` (`$6,500`)**. | Confirmado por propietario. |
| Tarifas altas confirmadas | `res_remodelacion_integral` Premium: **`$47,000/m²`** · `corp_oficinas`: tarifa única **`$45,000/m²`**. | Confirmado por propietario (sin multiplicar por gama). |
| **Niveles sobre banqueta (`extraLevelPenalty`)** | **`0%` recargo paramétrico** por nivel adicional arriba de 2. El input `levels` se conserva como referencia técnica en EmailJS/WhatsApp. | Decisión confirmada el `2026-12-18`. |
| **Zonas geotécnicas CDMX** | `ZONA_I_LOMAS`: **`0%`** · `ZONA_II_TRANSICION`: **`+8%`** · `ZONA_III_LACUSTRE`: **`+16%`**, **ponderados por `structuralWeight`** (`1 + (mult - 1) × structuralWeight`). | Decisión confirmada el `2026-12-18` (reflejada solo en el desglose del resultado tras liberar datos). |
| **Edomex conurbado** | **`+1%` general** sobre la obra base (independiente de `structuralWeight`; aplica incluso cuando `structuralWeight === 0`). | CSV col. 16 (`Naucalpan`, `Huixquilucan`, `Tlalnepantla`, `Atizapán`). |
| **Condición de sitio (tope único)** | **`+8%` una sola vez** si aplica **una o más** de: `demolicion_parcial`, `hasBasement` (sótano/excavación) o `hasSteepSlope` (desnivel pronunciado). | Confirmado el `2026-12-18`. No se acumula (`max = +8%`). |
| Retiro de `inmueble_operacion` y descuento `obra_gris` | `inmueble_operacion` (`+18%`) fue **eliminado**; `obra_gris` se conserva solo como contexto informativo con **`0%`** ajuste (sin el `-8%` anterior). | Confirmado el `2026-12-18` para evitar descuentos dobles en obra gris y alinear con el CSV. |
| **Logística restringida** | **`+20%`** (`restringido`): torre corporativa, plaza comercial, horario nocturno o callejón sin acceso de camión. Consolida el antiguo tramo `calle_estrecha`. | CSV col. 17. |
| **Fast-Track (urgencia)** | **`0%` recargo monetario**; reduce el plazo estimado (`0.8×`, mínimo `2 semanas`). | CSV col. 19. |
| **Montos mínimos en adicionales** | **Eliminados** (`minAmount` retirado). `gestoria_dro` = **`3%` exacto** e `instalaciones_especiales` = **`12%` exacto** sobre obra ajustada. | Confirmado el `2026-12-18` para respetar estrictamente el CSV. |
| **IVA y nota fiscal** | Mostrar **Subtotal sin IVA + IVA `16%` + Total con IVA**. En `res_nueva` se incluye nota aclaratoria sobre posible exención de IVA en casa habitación nueva. | CSV col. 23. |
| **Rango final** | **Simétrico `-15% / +15%`** alrededor del punto medio (mostrado con IVA y su equivalente sin IVA). | CSV col. 24. |
| **Visibilidad de precios y porcentajes** | Ningún paso (`1`–`5`) muestra montos en MXN, porcentajes, recargos ni zona geotécnica antes de enviar el Lead Gate del Paso 5; todo el desglose se libera únicamente en la pantalla de resultado. | Regla UX confirmada el `2026-12-18`. |
| **Correo electrónico** | **Obligatorio** junto con nombre completo y WhatsApp de 10 dígitos. | CSV col. 26. |

---

## 4. Matrices de Tarifas Vigentes (MXN / m², antes de IVA)

### 4.1 Residencial (`pricingMode: "grades"`)

| ID | Etiqueta | Estándar | Plus | Premium | Peso Estructural | Semanas / 100 m² |
|---|---|---:|---:|---:|---:|---:|
| `res_nueva` | Obra Nueva Residencial | `$12,500` | `$23,500` | `$36,500` | `0.42` | `14` |
| `res_ampliacion` | Ampliación Estructural | `$14,500` | `$21,500` | `$32,500` | `0.48` | `12` |
| `res_remodelacion_integral` | Remodelación Integral | `$11,500` | `$22,000` | `$47,000` | `0.15` | `10` |
| `res_remodelacion_parcial` | Remodelación Parcial | `$3,500` | `$5,000` | `$6,500` | `0.00` | `5` |

### 4.2 Corporativo, Comercial, Salud y Obra Civil (`variants` / `fixed`)

| ID | Modalidad | Tarifa / m² | Peso Estructural | Semanas / 100 m² | Alcance / Nota |
|---|---|---:|---:|---:|---|
| `corp_oficinas` | Única (fit-out sobre obra gris) | `$45,000` | `0.08` | `8` | Tarifa fija sin multiplicador de gama. |
| `com_local` | `local_nuevo_sin_acabados` | `$6,500` | `0.35` | `7` | Local / bodega desde cero sin acabados. |
| `com_local` | `local_nuevo_con_acabados` | `$21,000` | `0.35` | `9` | Local / bodega desde cero con acabados. |
| `com_local` | `local_remodelacion` | `$5,500` | `0.08` | `5` | Remodelación básica de local comercial. |
| `com_local` | `retail_remodelacion` | `$25,000` | `0.10` | `8` | Remodelación integral de retail / tienda de marca. |
| `com_restaurante` | `rest_desde_cero` | `$25,950` | `0.35` | `11` | Construcción desde cero con cocina/extracción. |
| `com_restaurante` | `rest_remodelacion` | `$15,500` | `0.12` | `8` | Remodelación sobre local existente. |
| `salud_clinica` | `clinica_desde_cero` | `$15,000` | `0.35` | `9` | Sin equipamiento ni mobiliario de especialidad. |
| `salud_clinica` | `clinica_remodelacion` | `$18,000` | `0.10` | `9` | Sin equipamiento ni mobiliario de especialidad. |
| `civil_general` | Única (obra civil menor) | `$4,000` | `0.65` | `6` | Bardeos, cimentaciones, firmes o urbanización básica. |

*(Los pesos estructurales `0.35` en variantes "desde cero" de comercial/salud representan obra con cimentación/estructura nueva; las variantes de remodelación usan `0.08–0.12`.)*

### 4.3 Diseño e Ingenierías por m² (Tabla Arq. Eric, `2026-12-18`)

Cada fase se selecciona de forma independiente en el Paso 4 y se multiplica por `areaM2`. En subtipos residenciales usa la gama elegida en el Paso 3; en subtipos de tarifa fija o por modalidad aparece un selector específico (`Estándar` / `Plus` / `Premium`) cuando se marca al menos una fase.

| ID | Fase | Entregables | Estándar | Plus | Premium |
|---|---|---|---:|---:|---:|
| `ante_proyecto` | Anteproyecto | Propuesta general, distribución, planos básicos (plantas, cortes, alzados), 3D y estimado preliminar. | `$200/m²` | `$280/m²` | `$380/m²` |
| `proyecto_arq` | Proyecto Arquitectónico | Planos arquitectónicos, acabados, carpintería, cancelería, herrería y detalles. | `$250/m²` | `$350/m²` | `$500/m²` |
| `proyecto_ejecutivo` | Proyecto Ejecutivo e Ingenierías | Topografía, estructural, hidráulica, sanitaria, eléctrica, gas, voz y datos. | `$350/m²` | `$500/m²` | `$700/m²` |
| *Suma referencial* | *Las 3 fases completas* | *Paquete integral de diseño e ingenierías* | *`$800/m²`* | *`$1,130/m²`* | *`$1,580/m²`* |

### 4.4 Adicionales Porcentuales (sin monto mínimo)

- `gestoria_dro`: **`3%`** sobre `adjustedConstruction`.
- `instalaciones_especiales`: **`12%`** sobre `adjustedConstruction`.

---

## 5. Validaciones Anti-Spam y Calificación de Leads (`LeadScoring`)

### Validación por Paso (`validateStep`)
- **Paso 1:** Requiere `sector`, `subtype` y `subtypeVariant` válida cuando `pricingMode === "variants"`.
- **Paso 2:** Requiere `municipalityKey`, `areaM2` entre `10` y `50,000`, `levels` entre `1` y `30` y `postalCode` de 5 dígitos si se captura.
- **Paso 5 (Lead Gate):**
  - `fullName`: mínimo 3 caracteres.
  - `phone`: 10 dígitos numéricos reales (rechaza dígitos idénticos y secuencias triviales `1234567890` / `0123456789`).
  - `email`: **obligatorio** con validación de formato estándar.

### Algoritmo de Scoring (`0 – 100` puntos, 4 señales × `25 pts`)

| Señal del CSV | Condición | Puntos |
|---|---|---:|
| Tenencia del inmueble | `tenure === 'propietario'` o `'contrato_renta'` | `+25` |
| Inicio `< 3 meses` | `timeline === 'inmediato_30d'` o `'1_a_3_meses'` | `+25` |
| Planos / proyecto | `plansStatus === 'completos'` | `+25` |
| Presupuesto / recursos | `budgetStatus === 'aprobado_propio'` | `+25` |

- **Clasificación:**
  - **`CALIENTE`**: `score >= 75` (3 o 4 señales)
  - **`TIBIO`**: `score >= 50 && score < 75` (2 señales)
  - **`FRIO`**: `score < 50` (0 o 1 señal)

---

## 6. Integración EmailJS, PDF y WhatsApp Comercial

- **Descarga de Cotización PDF (`src/lib/estimator/pdf.ts`):** Al completar el Paso 5, el botón *"Descargar cotización (PDF)"* importa `jspdf` bajo demanda y descarga un documento tamaño carta con folio determinista (`CGY-YYYYMMDD-XXXX`), logotipo institucional (vía `brandInfo` desde `SiteConfig`), rango `−15% / +15%` con y sin IVA, parámetros del proyecto, desglose partida por partida, notas del cliente y avisos fiscales/alcance/Beta (sin exponer el scoring interno de lead).
- **EmailJS (`src/lib/email/emailjs.ts`):** Se envía en segundo plano sin bloquear el estimado en pantalla, usando `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_ESTIMATOR_TEMPLATE_ID` (fallback a `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`) y `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`. Incluye campos nuevos (`subtype_variant`, `has_steep_slope`, `site_difficulty_applied`, `budget_status`, `engineering_grade`, `applied_rate_m2`, `estimate_subtotal_sin_iva`, `estimate_iva`, `estimate_total_con_iva`, `estimate_range_sin_iva`).
- **WhatsApp Comercial (`src/lib/whatsapp.ts`):** El botón *"Solicitar revisión técnica por WhatsApp"* apunta a `site.whatsappNumber` con modalidad/gama, rango con IVA (`±15%`), equivalente sin IVA, semanas estimadas y mención de exención de IVA cuando es `res_nueva`.
