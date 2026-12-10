# docs/design.md — Sistema Visual, Paleta y Motion de Coingenya

Contrato visual canónico para la interfaz de **Coingenya** (citado en [AGENTS.md](../AGENTS.md)). Todo componente y hoja de estilos debe adherirse estrictamente a estas definiciones.

## Dirección Estética

**Rigor Técnico & Editorial Arquitectónico.** Coingenya proyecta autoridad constructiva, ingeniería MEP de precisión y diseño habitable con calidez sobria (*"Diseñamos para construir, presupuestamos para decidir, gestionamos para cumplir"*). La fotografía real de obra y la geometría ortogonal lideran la composición sobre fondos limpios y respirables, sin estética genérica de plantilla SaaS.

---

## 1. Paleta Oficial y Tokens (`src/app/globals.css`)

Se conservan estrictamente los colores corporativos actuales de la firma en combinación con neutros minerales, tonos tierra cálidos y escenarios oscuros sobrios, definidos vía `@theme` en Tailwind v4:

| Token CSS | Valor Hex | Rol en la Interfaz |
|---|---|---|
| `--color-canvas` | `#ffffff` | Superficie principal de página y lectura. |
| `--color-bone` | `#eeede9` | Superficie alternada cálida (bandas editoriales e inputs sobre fondo claro). |
| `--color-bone-hover` | `#e3e1db` | Estado hover de controles neutros sobre fondo claro. |
| `--color-ink` | `#181a1d` | Tinta principal de lectura, escenarios oscuros (Hero, Footer, bandas técnicas) y hover de CTA primario. |
| `--color-ink-muted` | `#4e5158` | Texto secundario, descripciones y etiquetas de metadatos. |
| `--color-brand-navy` | `#0e1e52` | Color institucional primario (logotipo). Reservado para CTAs primarios, indicadores activos y botón WhatsApp. |
| `--color-brand-navy-dark` | `#09153b` | Estado hover/active de acciones en azul marino. |
| `--color-brand-sand` | `#b5a486` | Acento cálido tierra (arena/piedra). Usado en kickers sobre oscuro, numeración de pasos, énfasis técnicos y detalle editorial. |
| `--color-surface-elevated` | `#22252a` | Tarjetas o controles sutiles dentro de secciones `--color-ink`. |

### Reglas de Uso de Color

1. **Alternancia de Superficies:** Las secciones alternan de forma intencional entre `canvas` (`#ffffff`), `bone` (`#eeede9`) y bloques estratégicos en `ink` (`#181a1d`) para ritmo visual sin saturar.
2. **Exclusividad del Azul Marino:** El relleno sólido `bg-brand-navy text-white` se reserva a botones de acción primaria (`Cotizar Proyecto`, `Enviar Solicitud`, `WhatsAppFloat`) y marcadores activos esenciales.
3. **Contraste Garantizado:** Todo texto sobre fotografía lleva un *scrim* oscuro graduado (`bg-ink/65` o gradiente `from-ink/90`) que asegure legibilidad WCAG AA+.

---

## 2. Tipografía

Se utiliza una pareja arquitectónica moderna cargada mediante `next/font/google` en `src/app/layout.tsx`:

| Rol | Fuente | Pesos | Uso Permitido |
|---|---|---|---|
| **Display y Titulares** | `Space Grotesk` (`--font-display`) | `400`, `500`, `600`, `700` | `h1`, `h2`, `h3`, cifras destacadas, palabra de marca y encabezados de sección. |
| **Cuerpo y Etiquetas** | `Inter` (`--font-sans`) | `400`, `500`, `600` | Párrafos (`max-w-[65ch]`), navegación, botones, formularios y datos técnicos. |

- **Regla numérica:** Todas las métricas (`18+`, `m²`, contadores de pasos `01 / 06`, teléfonos y fichas técnicas) usan `font-variant-numeric: tabular-nums` en `Space Grotesk` o `Inter`. Se evita `font-mono`.
- **Logotipo:** Se mantiene intacto el logotipo oficial de Coingenya (`public/brand/logo-coingenya.png` sobre claro y `public/brand/logo-coingenya-light.png` sobre oscuro, hasta recibir la versión vectorial editable del cliente).

---

## 3. Geometría Ortogonal (`0px`) y Espaciado

1. **Esquinas Rectas (`0px`):** Todos los botones, tarjetas, imágenes, tabs, inputs y modales mantienen `border-radius: 0px` (`rounded-none`), reforzando el carácter tectónico de planos y estructura.
2. **Única Excepción Circular:** El disparador flotante de WhatsApp (`WhatsAppFloat`, `h-14 w-14 rounded-full`) es el único elemento circular permitido.
3. **Sin Ruido Decorativo:** Se evitan sombras difusas (`box-shadow: none`) y bordes gruesos en tarjetas. La separación se logra mediante contraste de superficies, tipografía y aire vertical generoso (`py-20 md:py-28 lg:py-32`).
4. **Alineación Consistente:** Todo contenido respeta un contenedor máximo uniforme (`max-w-7xl mx-auto px-5 sm:px-8 lg:px-10`), con bordes izquierdo y derecho alineados entre secciones.
5. **Fotografía Limpia:** Fuera del Hero y las tarjetas interactivas con estado hover, las fotografías no llevan texto ni descripciones superpuestas que ensucien la obra.

---

## 4. Vocabulario y Contrato de Motion

Basado en `.agents/skills/animation-vocabulary/SKILL.md` y `.agents/skills/design-taste-frontend/SKILL.md`:

| Momento UI | Término de Motion | Especificación Técnica |
|---|---|---|
| **Entrada de Hero** | *Fade in* + *Translate* + *Stagger* | Única vez al montar (`ease-out`, duración `400–600ms`, desplazamiento corto `12px–16px`). Sin parpadeos al volver a scrollear. |
| **Metodología paso a paso** | *Pinned scrollytelling* / *Scroll-driven animation* | En desktop (`lg+`): columna izquierda con pasos `01..N` y columna derecha `sticky` con fotografía contextual sincronizada al paso activo. En móvil: apilamiento vertical limpio sin márgenes negativos ni scroll-jacking. |
| **Cifras Clave** | *Number ticker* + *Tabular numbers* | Conteo ascendente suave al entrar en viewport (`once: true`) con dígitos tabulares para evitar salto horizontal. |
| **Tarjetas y Fotos** | *Hover effect* + *Scale* | La fotografía hace `scale(1.03)` dentro de su contenedor `overflow-hidden` (`duration-500 ease-out`); las tarjetas interactivas responden con paso tonal o elevación sutil de `2px`. |
| **Botones** | *Press / Tap feedback* | Transición rápida de color y sutil `active:scale-[0.98]`. Área táctil mínima `44×44px`. |
| **Modales y Lightbox** | *Enter / Exit* (`AnimatePresence`) | Transición de opacidad/escala breve (`200ms ease-out`), bloqueo de scroll del body, foco atrapado y cierre con `Escape`. |

### Guardrails de Rendimiento y Accesibilidad

- **Aceleración por Hardware:** Animar únicamente `transform` y `opacity`. Prohibido animar `width`, `height`, `top` o `left` que disparen *layout thrashing*.
- **Reduced Motion:** Respetar estrictamente `@media (prefers-reduced-motion: reduce)` en CSS y `useReducedMotion()` en `motion`, dejando todo contenido visible sin desplazamientos ni tickers cuando esté activo.
- **Sin efectos fuera de dominio:** Prohibido usar `tilt` 3D en tarjetas, shaders decorativos de plantilla tech, o fade-ins repetitivos en cada bloque de la página.
