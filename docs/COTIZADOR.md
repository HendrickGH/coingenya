# docs/COTIZADOR.md — Reglas de Negocio del Cotizador Paramétrico

Contrato técnico y funcional del **Cotizador Dinámico Paramétrico** de **Coingenya** (citado en [AGENTS.md](../AGENTS.md)).

> [!WARNING]
> **Estado de Calibración (Versión Beta):** Las tarifas base (`baseRateM2`), factores geotécnicos, porcentajes de partidas adicionales y multiplicadores de complejidad vigentes son **referenciales para filtro inicial de leads**. No representan un presupuesto contractual ni sustituyen el catálogo de conceptos en Neodata. Su calibración definitiva con costos reales de obra queda pendiente para una fase posterior.

---

## 1. Propósito Comercial: Filtro y Pre-Calificación de Leads

El cotizador no busca emitir una cotización cerrada al centavo, sino cumplir tres objetivos comerciales en 5 pasos breves:

1. **Filtrar tráfico no calificado** antes de asignar horas de socios o preconstrucción (identificando curiosos sin inmueble, escalas fuera de rango o números falsos).
2. **Dar un rango paramétrico transparente** (`-20% / +25%`) acorde al tipo de proyecto, zona de la ZMVM, condición del inmueble y gama de acabados.
3. **Etiquetar automáticamente al prospecto (`CALIENTE` / `TIBIO` / `FRIO`)** al enviar el payload a EmailJS y al prellenar el enlace directo hacia el WhatsApp comercial de Coingenya.

---

## 2. Arquitectura y Flujo de 5 Pasos (`src/lib/estimator/`)

```text
Paso 1: Sector y Subtipo  ──▶  Paso 2: Ubicación ZMVM y Escala  ──▶  Paso 3: Condición, Logística y Gama
       │                                                                      │
       ▼                                                                      ▼
Paso 5: Calificación Comercial + Lead Gate  ◀──  Paso 4: Alcance Adicional y Urgencia
```

- **`src/lib/estimator/types.ts`**: Contratos estrictos (`QuoteFormState`, `EstimateOutput`, `LeadPriority`, `GeotechZone`, etc.).
- **`src/lib/estimator/config.ts`**: Parámetros centralizados (`COINGENYA_CONFIG`) sin credenciales hardcoded.
- **`src/lib/estimator/engine.ts`**: Funciones puras de validación (`validateStep`), cálculo (`calculateEstimate`), scoring (`calculateLeadScore`) y despacho (`buildEmailJSPayload`).
- **`src/components/organisms/EstimatorWizard.tsx`**: Interfaz interactiva reutilizada en tres puntos:
  - Modal global disparado desde el botón **"Cotizar Proyecto"** del Header (`EstimatorModal.tsx`).
  - Sección de cierre en el Landing Page (`/` vía `ContactHub.tsx`).
  - Página dedicada de contacto (`/contacto`).

---

## 3. Reglas Paramétricas Vigentes (Referenciales)

### 3.1 Subtipos y Tarifas Base (`baseRateM2` en MXN)

| ID | Sector | Etiqueta | Tarifa Base / m² | Peso Estructural | Semanas / 100 m² |
|---|---|---|---|---|---|
| `res_nueva` | `residencial` | Obra Nueva Residencial | `$18,500` | `0.42` | `14` |
| `res_ampliacion` | `residencial` | Ampliación Estructural | `$16,200` | `0.48` | `12` |
| `res_remodelacion_integral` | `residencial` | Remodelación Integral | `$13,800` | `0.15` | `10` |
| `res_remodelacion_parcial` | `residencial` | Remodelación Parcial | `$7,900` | `0.00` | `5` |
| `corp_oficinas` | `corporativo` | Oficinas Corporativas | `$15,400` | `0.08` | `8` |
| `com_local` | `corporativo` | Local Comercial / Retail | `$14,600` | `0.10` | `7` |
| `com_restaurante` | `corporativo` | Restaurante / Alimentos | `$19,800` | `0.12` | `10` |
| `salud_clinica` | `corporativo` | Clínica / Consultorio | `$17,500` | `0.10` | `9` |
| `civil_general` | `civil` | Obra Civil | `$9,500` | `0.65` | `8` |

### 3.2 Zonas Geotécnicas ZMVM (`geotech`)

El ajuste geotécnico se aplica **únicamente sobre el `structuralWeight`** de cada subtipo:
$$\text{factorGeoEfectivo} = 1 + (\text{multiplicadorZona} - 1) \times \text{structuralWeight}$$

- `ZONA_I_LOMAS` (`1.00`): Álvaro Obregón, Cuajimalpa, Tlalpan.
- `ZONA_II_TRANSICION` (`1.08`): Miguel Hidalgo, Coyoacán, Azcapotzalco.
- `ZONA_III_LACUSTRE` (`1.22`): Cuauhtémoc, Benito Juárez, Iztapalapa, Gustavo A. Madero.
- `EDOMEX_CONURBADO` (`1.04`): Naucalpan, Huixquilucan, Tlalnepantla, Atizapán de Zaragoza.

### 3.3 Multiplicadores de Complejidad, Acabados y Extras

1. **Verticalidad y sótano:** `+18%` si `hasBasement === true`; `+3.5%` por cada nivel adicional arriba de `2`.
2. **Condición del sitio:** `terreno_plano` (`1.00`), `obra_gris` (`0.92`), `demolicion_parcial` (`1.15`), `inmueble_operacion` (`1.18`).
3. **Logística y horario:** `normal_diurno` (`1.00`), `calle_estrecha` (`1.10`), `plaza_torre_nocturno` (`1.24`).
4. **Gama de acabados:** `estandar` (`1.00`), `plus` (`1.25`), `premium` (`1.55`).
5. **Adicionales (`extras`, con monto mínimo garantizado):**
   - `proyecto_ejecutivo`: `max(obraAjustada * 0.08, $45,000)`
   - `gestoria_dro`: `max(obraAjustada * 0.04, $35,000)`
   - `instalaciones_especiales`: `max(obraAjustada * 0.14, $40,000)`
6. **Urgencia:** `normal` (`1.00`) vs `fast_track` (`1.15` en costo, `0.80` en semanas estimadas, mínimo `2` semanas).
7. **Rango final:** `rangeMin = baseMidpoint * 0.80` (`-20%`), `rangeMax = baseMidpoint * 1.25` (`+25%`).

---

## 4. Validaciones Anti-Spam y Calificación de Leads (`LeadScoring`)

### Validación por Paso (`validateStep`)
- **Paso 1:** Requiere `sector` y `subtype`.
- **Paso 2:** Requiere `municipalityKey`, `areaM2` entre `10` y `50,000`, y `levels` entre `1` y `30`.
- **Paso 5 (Lead Gate):**
  - `fullName` mínimo 3 caracteres.
  - `phone` de 10 dígitos numéricos reales; rechaza dígitos idénticos (`1111111111`) y secuencias triviales (`1234567890`, `0123456789`).
  - `email` opcional con validación de formato estándar cuando se proporciona.

### Algoritmo de Scoring (`0 – 100` puntos)

| Señal | Puntos |
|---|---|
| `tenure === 'propietario'` | `+35` |
| `tenure === 'contrato_renta'` | `+25` |
| `timeline === 'inmediato_30d'` | `+35` |
| `timeline === '1_a_3_meses'` | `+25` |
| `timeline === '3_a_6_meses'` | `+10` |
| `plansStatus === 'completos'` | `+20` |
| `extras` incluye `'proyecto_ejecutivo'` (sin planos completos) | `+15` |
| `baseMidpoint >= $1,500,000 MXN` | `+10` |

- **Clasificación:**
  - **`CALIENTE`**: `score >= 75`
  - **`TIBIO`**: `score >= 45 && score < 75`
  - **`FRIO`**: `score < 45`

---

## 5. Integración EmailJS y WhatsApp Comercial

- **EmailJS (`src/lib/email/emailjs.ts`):** Se envía en segundo plano sin bloquear el desbloqueo inmediato del estimado en pantalla, usando `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_ESTIMATOR_TEMPLATE_ID` (con fallback a `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`) y `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`.
- **WhatsApp Comercial (`src/lib/whatsapp.ts`):** El botón *"Solicitar revisión técnica por WhatsApp"* apunta siempre al número oficial de Coingenya (`site.whatsappNumber`), prellenando los datos del proyecto, rango estimado, municipio y el teléfono de contacto del prospecto.
