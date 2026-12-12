# docs/commit.md — Política de Commits Atómicos

Este documento define las reglas obligatorias de versionado en Git para el proyecto **Coingenya** (citado en [AGENTS.md](../AGENTS.md)).

## Principio Central: Commits Atómicos por Unidad de Trabajo

Cada commit debe representar **una sola unidad lógica coherente y verificable**. Después de aplicar cualquier commit aislado, el proyecto debe seguir compilando y teniendo sentido funcional completo.

### Reglas Obligatorias

1. **Una intención por commit:** No mezcles cambios de infraestructura, documentación, CMS y múltiples pantallas sin relación en un solo commit.
2. **No dividir por tipo de archivo sin sentido funcional:** Evita commits separados de "solo tipos" o "solo estilos" si no aportan una unidad completa; mantén tipos, tests/validadores y documentación asociados al cambio que explican.
3. **Prohibida la atribución de IA:** Nunca agregues `Co-Authored-By:` ni referencias a asistentes de IA en los mensajes de commit.
4. **Tamaño saludable de revisión:** Procura mantener cada commit o slice de PR debajo de ~400 líneas de código editado (excluyendo archivos generados como `pnpm-lock.yaml` o `variants.generated.json`).
5. **Registro inmediato tras cada cambio:** Cada cambio completado y verificado —por mínimo que sea (contenido JSON, imágenes optimizadas, documentación o ajustes puntuales)— debe commitearse de inmediato antes de pasar a otra tarea, evitando acumular archivos sin commitear en el working tree.

---

## Formato Conventional Commits

```text
<tipo>(<ámbito>): <resumen imperativo en presente y minúsculas>

[cuerpo opcional explicando el porqué del cambio]
```

### Tipos Permitidos

| Tipo | Cuándo Usarlo |
|---|---|
| `feat` | Nueva capacidad visible para el usuario, ruta, organismo o colección CMS. |
| `fix` | Corrección de un defecto de render, accesibilidad, OAuth, SEO o build. |
| `docs` | Creación o actualización de documentación (`AGENTS.md`, `docs/*.md`, guías). |
| `refactor` | Reestructuración interna sin alterar comportamiento externo (ej. extraer molécula DRY). |
| `style` | Ajustes visuales o de tokens CSS sin cambios de lógica ni estructura. |
| `build` | Configuración de Next.js, Tailwind v4, dependencias o scripts del pipeline. |
| `chore` | Mantenimiento de `.gitignore`, limpieza de archivos legacy o tooling auxiliar. |

### Ámbitos Recomendados (`<ámbito>`)

- `docs` — Documentación normativa y contratos.
- `foundation` — Next.js, Tailwind v4, TypeScript, layout base.
- `images` — Pipeline ImageMagick, `sync-images.mjs`, custom loader.
- `cms` — Sveltia CMS (`config.yml`, `sync-cms.mjs`, schemas `content/`).
- `oauth` — Cloudflare Pages Functions (`functions/api/auth.ts`, `callback.ts`).
- `atoms` / `molecules` / `organisms` / `templates` — Capas Atomic Design.
- `pages` — Rutas públicas (`app/**/page.tsx`) y SEO (`sitemap.ts`, `robots.ts`).
- `contact` — Integración EmailJS y enlaces WhatsApp.

---

## Checklist Previo al Commit

Antes de ejecutar `git commit`:

- [ ] El diff incluye únicamente archivos de la unidad de trabajo actual (`git diff --stat`).
- [ ] El código pasa `pnpm typecheck` y `pnpm lint` (cuando aplique código TS/TSX).
- [ ] No se suben credenciales (`.env.local`), carpetas pesadas ignoradas (`images/`, `public/images/catalog/`, `public/admin/vendor/`) ni archivos temporales.
- [ ] El mensaje describe **qué resuelve o entrega** el commit, no una lista mecánica de archivos.
