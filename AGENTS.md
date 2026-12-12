# AGENTS.md — Contrato Técnico de Coingenya

Contrato raíz para cualquier agente o desarrollador que trabaje en este repositorio. Lee y aplica los documentos normativos citados aquí antes de crear, editar o revisar código.

## Documentación Normativa (Lectura Obligatoria)

| Documento | Alcance | Regla Principal |
|---|---|---|
| [docs/commit.md](docs/commit.md) | Control de versiones | Commits atómicos por unidad de trabajo en formato Conventional Commits, sin atribución de IA. |
| [docs/design.md](docs/design.md) | Sistema visual y motion | Paleta oficial Coingenya, tipografía `Space Grotesk` + `Inter`, geometría ortogonal `0px` y vocabulario de animación. |
| [docs/atomicdesign.md](docs/atomicdesign.md) | Arquitectura de componentes | Jerarquía estricta en 4 capas (`atoms` → `molecules` → `organisms` → `templates`) y patrón DRY con props dinámicas. |
| [docs/COTIZADOR.md](docs/COTIZADOR.md) | Cotizador paramétrico | Reglas de negocio, scoring de leads (`CALIENTE`/`TIBIO`/`FRIO`) y calibración pendiente en fase Beta. |

---

## Stack Tecnológico

- **Framework:** Next.js 16 (App Router, `output: 'export'`, TypeScript estricto).
- **Estilos:** Tailwind CSS v4 (`@theme` CSS-first en `src/app/globals.css`, sin `tailwind.config.js`).
- **Animación:** Híbrido ligero con CSS/Tailwind + `motion` (`framer-motion` v12 / `motion/react`) aislada en Client Components puntuales (`PinnedMethodology`, `NumberTicker`, modales), respetando `prefers-reduced-motion`.
- **CMS:** **Sveltia CMS** (`@sveltia/cms` instalado como dependencia npm en `package.json`, sin CDN externo; bundle copiado a `public/admin/vendor/` mediante `predev` y `prebuild`).
- **Hosting y OAuth:** **Cloudflare Pages** con **Cloudflare Pages Functions** en `functions/api/auth.ts` y `functions/api/callback.ts` para OAuth con GitHub.
- **Contacto Placeholder y Cotizador Paramétrico:** `@emailjs/browser` (`NEXT_PUBLIC_EMAILJS_*`) + enlace dinámico a WhatsApp. El cotizador dinámico (`src/lib/estimator/` + `EstimatorWizard.tsx`) opera como filtro inicial de leads con tarifas referenciales sujetas a calibración (ver [docs/COTIZADOR.md](docs/COTIZADOR.md)).
- **Pipeline de Imágenes:** `ImageMagick` (`magick`) procesando fuentes hacia `images-optimizado/` (AVIF `q62` + variantes `480` / `960`), sincronizado a `public/images/catalog/` en `prebuild` y servido vía *custom loader* de `next/image` (`src/lib/image/loader.ts`).

---

## Estructura del Repositorio

```text
AGENTS.md                   Contrato raíz del proyecto
docs/
  commit.md                 Política de commits atómicos y Conventional Commits
  design.md                 Tokens visuales, tipografía, geometría 0px y motion
  atomicdesign.md           Reglas de capas Atomic Design y patrón DRY
content/                    Fuente de verdad editable por Sveltia CMS (JSON)
  pages/                    Singletons globales (site, home, about, technical, contact)
  projects/                 Casos de estudio y galerías dinámicas
  services/                 Especialidades y división Coingenya Serv
  methodology/              Pasos del bloque Pinned Scrollytelling
  alliances/                Clientes y alianzas estratégicas
  testimonials/             Testimonios (con bandera de validación cliente)
functions/
  api/                      Cloudflare Pages Functions para OAuth GitHub (auth + callback)
public/
  admin/                    Panel Sveltia CMS (index.html, config.yml, vendor/ gitignored)
  brand/                    Logotipos oficiales de Coingenya
  images/
    catalog/                Espejo AVIF generado por tools/sync-images.mjs (gitignored)
    uploads/                Medios cargados desde Sveltia CMS (rastreados en Git)
images/                     Fuentes crudas curadas (gitignored, solo entrada al pipeline)
images-optimizado/          Salida AVIF q62 y variantes generadas por tools/
tools/                      Scripts del pipeline de imágenes, sync CMS y validadores
src/
  app/                      Rutas App Router (6 rutas públicas + layout, sitemap, robots)
  components/               Capas Atomic Design (atoms, molecules, organisms, templates)
  lib/                      Lectores build-time (content/), loader de imágenes y EmailJS
  types/                    Contratos TypeScript estrictos del dominio CMS
```

---

## Estado del Proyecto: Versión Beta

- El sitio se encuentra actualmente en **Versión Beta** (hasta cierre explícito del propietario del proyecto).
- Durante la fase Beta se **conservan intencionalmente los registros placeholder** (`isPlaceholder: true` en métricas y testimonios, `"Pendiente de validación cliente"` en fichas de proyectos y el aviso del cotizador fase 2 en `/contacto`) como espacios reservados trazables desde Sveltia CMS.
- Ningún refactor debe eliminar estos placeholders mientras siga activa la fase Beta.

---

## Mapa de Rutas Públicas (6 Rutas)

1. `/` — Inicio conciso (6 bloques de alto contraste sin repetición visual: Hero `80svh`, Qué hacemos + comparador 3D vs Obra, Resumen tipográfico de 4 capacidades, Portafolio destacado, Alianzas y Contacto rápido).
2. `/nosotros` — La Firma, filosofía, cifras clave, Alianzas, Testimonios y proceso de trabajo paso a paso (`PinnedMethodology`).
3. `/servicios` — Especialidades técnicas (MEP, Arquitectura & Biofilia, Construcción & BIM), división `COINGENYA SERV & Consultoría` y modal de alcances.
4. `/proyectos` — Portafolio filtrable con galería dinámica y modal de expediente in-page (sin cambio de URL).
5. `/enfoque-tecnico` — Preconstrucción financiera, BIM/Revit/Neodata, sustentabilidad y biofilia.
6. `/contacto` — Formulario placeholder conectado a EmailJS, directorio de socios y WhatsApp directo.

*(El panel administrativo vive fuera del router de Next.js en `public/admin/`, accesible en `/admin/` en producción y `/admin/index.html` en desarrollo local).*

---

## Invariantes de Arquitectura

1. **Separación Content Seam:** Ningún componente bajo `src/components/**` puede importar `fs`, `src/lib/content/**` ni definir textos narrativos, métricas o rutas de imágenes hardcodeadas. Solo `src/app/**/page.tsx` y `src/app/layout.tsx` leen `src/lib/content/` y pasan datos por *props*.
2. **Exportación Estática Estrica (`output: 'export'`):** Prohibido usar `src/app/api/**`, `headers()`, `cookies()` en runtime o loaders de imagen dinámicos de servidor. Toda lógica de OAuth vive en `functions/api/` (Cloudflare Pages Functions).
3. **Integridad y Optimización de Imágenes:** Todas las imágenes nuevas o actualizadas del sitio deben colocarse en `images/` y recibir el tratamiento de optimización con `bash tools/process-images.sh` (generando AVIF `q62` y variantes `480`/`960` en `images-optimizado/`) y sincronizarse a `public/images/catalog/` mediante `node tools/sync-images.mjs` (ejecutado también en `predev`/`prebuild`). Toda ruta emitida por `out/` debe existir en disco. Las imágenes subidas por Sveltia CMS en `/images/uploads/` deben resolverse sin error a través del *fallback* de `src/lib/image/loader.ts`. **Limpieza post-tratamiento:** cada vez que el usuario añada una nueva imagen suelta (por ejemplo, en la raíz del repositorio) para integrarla al sitio, el archivo original temporal debe eliminarse inmediatamente después de completar el tratamiento y la sincronización.
4. **Higiene Git:** Cada unidad lógica de implementación se valida (`pnpm typecheck && pnpm lint`) y se registra con un commit atómico según [docs/commit.md](docs/commit.md).

---

## Skills Activas del Proyecto

Las skills instaladas en `.agents/skills/` son referencia directa durante diseño, código y revisión:
- `design-taste-frontend` — Dirección de acabado profesional, layout y compuerta visual.
- `animation-vocabulary` — Terminología exacta de motion y transiciones.
- `framer-motion-animator` — Patrones de `motion` con aceleración GPU y `prefers-reduced-motion`.
- `nextjs-app-router-patterns` — Convenciones de Server/Client Components en App Router.
- `tailwind-design-system` — Tokens CSS-first y variantes en Tailwind CSS v4.
- `sveltia-cms` — Esquema de `config.yml`, campos y OAuth en Sveltia CMS.
- `seo-audit` — Metadatos, jerarquía semántica, `sitemap.xml` y `robots.txt`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
