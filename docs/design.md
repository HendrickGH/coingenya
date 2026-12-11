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

- **Regla numérica:** Todas las métricas (`18+`, `m²`, contadores de pasos secuenciales `01 / 06` en metodología, teléfonos y fichas técnicas) usan `font-variant-numeric: tabular-nums` en `Space Grotesk` o `Inter`. Los años calendario (`2017`) se renderizan fijos sin separador de miles ni animación de conteo, y no se numeran tarjetas o bloques paralelos sin orden secuencial obligatorio. Se evita `font-mono`.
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

Basado en `.agents/skills/animation-vocabulary/SKILL.md` y `.agents/skills/framer-motion-animator/SKILL.md`:

| Momento UI | Término de Motion | Especificación Técnica |
|---|---|---|
| **Transición de página y progreso** | *Page transition* + *Scroll-driven progress bar* | En `src/app/template.tsx`, entrada suave con curva arquitectónica `[0.22, 1, 0.36, 1]` y barra superior (`2px`) ligada a `useScroll` + `useSpring`. |
| **Entrada de Hero y Parallax** | *Reveal* + *Mask* + *Blur* + *Parallax* + *Text morph* | Titulares y bajadas emergen de máscara con desenfoque inicial (`blur(6px) -> 0`); fondo y primer plano se mueven a velocidades diferenciadas al scrollear (*Parallax* real); el título de obra activa alterna por carácter (*Text morph*), sin contadores numéricos ni indicadores animados al pie. |
| **Comparativa 3D vs Obra Real** | *Before / after slider* + *Line drawing* | Divisor interactivo arrastrable (mouse, touch y teclado) que compara en vivo el modelo 3D contra la obra ejecutada con geometría ortogonal `0px` y marco CAD trazado. |
| **Metodología y Pilares** | *Mask* + *Line drawing* + *Scroll-driven animation* | El marco CAD (`LineDrawingFrame`) se reserva exclusivamente para el comparador 3D/Obra y el visor contextual de metodología; las tarjetas y listados generales mantienen separación limpia por superficie o borde ortogonal de `1px`. |
| **Proyectos, Servicios y Galerías** | *Shared element transition* + *Stagger* + *Drag* + *Rubber-banding* | Al abrir un expediente o alcance, la fotografía viaja de la tarjeta al modal mediante `layoutId` compartido; las tarjetas interactivas elevan `2px` con zoom óptico sutil (`1.03`) y las tiras de galería admiten *Drag* táctil con inercia. |
| **Navegación, Tabs y Filtros** | *Layout animation* (`layoutId`) + *Direction-aware transition* + *Origin-aware animation* | Indicadores activos compartidos en navbar y tabs; las rejillas filtrables y el menú móvil nacen desde su disparador o deslizan según dirección de navegación, cerrables por *Swipe to dismiss*. |
| **Metodología paso a paso** | *Pinned scrollytelling* / *Scroll-driven animation* / *Accordion* | En desktop (`lg+`): riel vertical continuo al scroll, marcador activo `layoutId`, entregables expansibles tipo *Accordion / Collapse* y fotografía `sticky` con *Text morph* y zoom ligado al paso activo. |
| **Cifras Clave y Alianzas** | *Pop in* + *Number ticker* + *Tabular numbers* | Cifras contables entran con resorte *Pop in* (excluyendo años calendario); clientes y sectores se presentan sin cintas *Marquee* ni etiquetas redundantes. |
| **Botones, Formulario y WhatsApp** | *Press / Tap feedback* + *Shake / Wiggle* | Respuesta inmediata táctil (`scale: 0.98`), alerta *Shake / Wiggle* al validar errores en `ContactForm` y disparador estático sobrio en `WhatsAppFloat` con feedback táctil sin pulsos continuos. |
| **Modales y Lightbox** | *Origin-aware animation* + *Direction-aware transition* + *Swipe to dismiss* | Modales escalados desde su disparador (`POP_SPRING`), visor fotográfico direccional navegable o cerrable mediante gesto de arrastre, bloqueo de scroll del body y cierre por `Escape`. |

### Guardrails de Rendimiento y Accesibilidad

- **Aceleración por Hardware:** Animar únicamente propiedades compuestas (`transform`, `opacity`, `clipPath` y `filter` acotado a reveals cortos). Prohibido animar `width` o `left` que disparen *layout thrashing*; los acordeones aíslan el recálculo por `AnimatePresence`.
- **Umbrales Seguros en Viewport:** Todo *Scroll reveal* usa `viewport={{ once: true, amount: "some" }}` para garantizar visibilidad completa incluso en secciones más altas que el viewport móvil (`390×844`).
- **Reduced Motion:** `MotionProvider` monta `<MotionConfig reducedMotion="user">` en toda la aplicación, complementado con `useReducedMotion()` en tickers, *Marquee*, *Parallax* y gestos, y `@media (prefers-reduced-motion: reduce)` en CSS.
- **Coherencia Geométrica:** Ninguna animación altera los radios ortogonales (`0px`) ni añade *tilt* 3D o ruido decorativo ajeno al carácter arquitectónico.
