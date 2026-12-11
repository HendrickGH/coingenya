# docs/atomicdesign.md — Arquitectura Atomic Design y Patrón DRY

Este documento regula la organización, composición y reutilización de componentes en `src/components/` para **Coingenya** (citado en [AGENTS.md](../AGENTS.md)).

## Principio Rector: DRY y Props Dinámicas desde CMS

Todo módulo visual debe construirse como una pieza agnóstica de contenido, alimentada exclusivamente mediante *props* tipadas (`src/types/content.ts`).

- Si necesitamos un **Hero**, existe un solo organismo `HeroSection` reutilizable en Home y páginas secundarias cambiando sus *props* (`variant`, `slides`, `eyebrow`, `heading`, `subheadline`, `actions`).
- Si necesitamos una **Galería**, existe un solo organismo `DynamicGallery` reutilizable en el portafolio principal, en el modal de expediente y en vistas técnicas, recibiendo `items[]`, `layout` y *callbacks* por *props*.
- **Prohibido duplicar markup:** Si un patrón visual aparece en dos lugares, se extrae a molécula u organismo parametrizado antes de duplicar JSX.

---

## Jerarquía Estricta de 4 Capas

Las dependencias fluyen **únicamente hacia abajo**. Ninguna capa puede importar módulos de su mismo nivel hacia arriba ni saltarse el contrato hacia `src/lib/content/`.

```text
atoms  ──▶  molecules  ──▶  organisms  ──▶  templates  ──▶  src/app/**/page.tsx
```

| Capa | Carpeta | Responsabilidad | Qué Tiene Prohibido |
|---|---|---|---|
| **Átomos** | `src/components/atoms/` | Primitivas HTML estilizadas, tokens visuales, wrapper de `next/image`, tipografía, botones, iconos y contadores numéricos. | Importar moléculas, organismos o lógica de negocio/CMS. |
| **Moléculas** | `src/components/molecules/` | Unidades funcionales simples compuestas por átomos (`SectionHeading`, `ProjectCard`, `ServiceCard`, `StatItem`, `FormField`, `Tabs`, `ModalShell`). | Importar organismos o gestionar estado global de página. |
| **Organismos** | `src/components/organisms/` | Secciones completas de interfaz y bloques interactivos (`SiteHeader`, `HeroSection`, `DynamicGallery`, `PinnedMethodology`, `ProjectDossierModal`, `ContactForm`). | Hardcodear strings/fotos del negocio o leer archivos del disco (`fs`). |
| **Templates** | `src/components/templates/` | Composición pura de página: ubica organismos en orden lógico, controla alternancia de tonos (`canvas` / `bone` / `ink`) y recibe todo el paquete de props de la ruta. | Contener lógica de fetching; solo orquesta props recibidas desde `page.tsx`. |

---

## Inventario Objetivo de Componentes Reutilizables

### `atoms/`
- `Button.tsx`: Variantes (`primary`, `inverse`, `secondary`, `outline`, `quiet`), soporte a `<Link>` o `<button>`, flecha opcional y `min-h-[44px]`.
- `Container.tsx`: Ancho máximo uniforme (`max-w-7xl`) y márgenes horizontales iguales.
- `Heading.tsx`: Niveles `h1`–`h4` con escala `Space Grotesk`.
- `Text.tsx`: Variantes `lede`, `lg`, `base`, `sm`, `eyebrow` en `Inter`.
- `Section.tsx`: Wrapper semántico con `tone="canvas" | "bone" | "ink"` y densidad vertical (`default` / `compact`).
- `Photo.tsx`: Envoltorio único sobre `next/image` con soporte a relaciones de aspecto (`16/9`, `16/10`, `4/3`, `4/5`, `1/1`), zoom interno opcional y `sizes` explícito.
- `NumberTicker.tsx`: Client atom con `tabular-nums` y respeto a `prefers-reduced-motion`.
- `MotionProvider.tsx`: Envoltorio raíz `<MotionConfig reducedMotion="user">` para respetar preferencias del sistema.
- `ScrollProgress.tsx`: Indicador superior de lectura acoplado al scroll mediante `useScroll` + `useSpring`.
- `Reveal.tsx`: Átomo de entrada declarativa (`up`, `left`, `right`, `scale`, `clip`, `fade`, `pop`, `blur-up`) compatible con Server Components padres y umbrales seguros en viewport.
- `MaskText.tsx` & `TextMorph.tsx`: Átomos tipográficos para revelado por máscara + blur y morfismo carácter por carácter en títulos activos.
- `LineDrawingFrame.tsx` & `Rule.tsx`: Trazo vectorial SVG (`pathLength`) reservado a piezas focales (comparador 3D/Obra y visor de metodología) y separadores lineales animados.
- `StaggerGrid.tsx`: Par de átomos (`StaggerGroup` + `StaggerItem`) para orquestar cascadas ordenadas en grillas y listas.
- `Icon.tsx`, `Logo.tsx`.

### `molecules/`
- `BeforeAfterSlider.tsx`: Comparador arquitectónico arrastrable (*Before / after slider*) para modelo 3D vs obra real.
- `SectionHeading.tsx`: Orden canónico Eyebrow → Heading → Body Lede → Slot opcional `action`.
- `ProjectCard.tsx`: Tarjeta de obra limpia que delega el click al visor/modal sin acoplarse al router.
- `ServiceCard.tsx`: Tarjeta de especialidad con disparador al modal de alcances.
- `ProcessStepCard.tsx`: Unidad individual de paso secuencial (`01..N`) usada exclusivamente dentro de `PinnedMethodology`.
- `StatItem.tsx`, `TestimonialCard.tsx`, `AllianceItem.tsx`, `GalleryTile.tsx`.
- `FormField.tsx`, `Tabs.tsx`, `NavItem.tsx`, `ModalShell.tsx` (accesible con focus trap y `Escape`).

### `organisms/`
- `HeroSection.tsx`: Configurable vía `variant="home" | "page"`, soporta slider automático o imagen fija.
- `DynamicGallery.tsx`: Configurable vía `layout="mosaic" | "grid" | "horizontal-strip"`, reutilizada en Home, `/proyectos` y `ProjectDossierModal`.
- `PinnedMethodology.tsx`: Scrollytelling 50/50 parametrizado por `steps[]`.
- `ProjectDossierModal.tsx` & `ServiceScopeModal.tsx` & `ImageLightbox.tsx`.
- `SiteHeader.tsx`, `SiteFooter.tsx`, `WhatsAppFloat.tsx`.
- `MetricsBand.tsx`, `ServicesOverview.tsx`, `CapabilitiesStrip.tsx`, `ProjectsShowcase.tsx`, `AlliancesBand.tsx`, `TestimonialsBand.tsx`, `TechnicalPillars.tsx`.
- `ContactForm.tsx`: Cliente EmailJS + selector de servicio/alcance/tenencia + bloque de certidumbre y enlace dinámico a WhatsApp.
- `EstimatorWizard.tsx`, `EstimatorModal.tsx`, `ContactHub.tsx` & `FaqBand.tsx`: Cotizador paramétrico de 5 pasos (modal desde Navbar y vista en `/` y `/contacto`) y preguntas frecuentes con schema `FAQPage`.

### `templates/`
- `SiteChrome.tsx`, `LandingTemplate.tsx`, `AboutTemplate.tsx`, `ServicesTemplate.tsx`, `ProjectsTemplate.tsx`, `TechnicalTemplate.tsx`, `ContactTemplate.tsx`.

---

## Reglas de Higiene en Código Nuevo

1. **Prop-Driven UI:** Todo campo editable en `public/admin/config.yml` debe corresponder 1:1 con una interfaz en `src/types/content.ts` y viajar hasta el componente como *prop*.
2. **Client Islands Mínimos:** Solo los componentes que usen hooks de navegador (`useState`, `useEffect`, `motion`, EmailJS) llevan `'use client'`. El resto permanece como Server Components para maximizar rendimiento estático en `output: 'export'`.
3. **Estados Vacíos y Placeholders Seguros:** `DynamicGallery`, `TestimonialsBand` y `ProjectsShowcase` deben manejar arrays vacíos o registros con bandera `isPlaceholder` sin romper el layout.
4. **Cero Estilos Inline Arbitrarios:** Usar utilidades de Tailwind CSS v4 vinculadas a los tokens `@theme` definidos en [docs/design.md](design.md).
