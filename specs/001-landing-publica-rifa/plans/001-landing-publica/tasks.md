# Tasks — Plan 001: Landing pública de rifa

Plan: `./plan.md` · Spec: `../../spec.md`

Leyenda: `[ ]` pendiente · `[~]` en curso · `[x]` hecha

## Datos / modelo
- [x] T01 — Añadir `slug` a Rifa y migración con backfill (`prisma/schema.prisma`, migrations)

## Lógica de negocio
- [x] T02 — `slugify` (`src/common/utils/slug.ts`)
- [x] T03 — Slug único en `create`, `findPublicBySlug` (`rifas.service.ts`)

## Control de peticiones
- [x] T04 — Throttler + `PublicRifasController` (`rifas.module.ts`, `app.module.ts`)

## Interfaz
- [x] T05 — Config `publicRefreshSeconds` y variables (`config.ts`, helpers, .env.example, quasar.config.ts, init-container.sh)
- [x] T06 — Ruta pública y botón/diálogo de enlace (`routes.ts`, `RifaItem.vue`, `PublicLinkDialog.vue`)
- [x] T07 — Composable `usePublicRifa`, `PublicTicket.vue`, `PublicRifaPage.vue`

## Tests
- [x] T08 — Tests unitarios API (slug, service, controller)

## Validación y documentación
- [ ] T09 — Validar en navegador (PENDIENTE: sin navegador en la sesión; API verificada con curl)
- [x] T10 — Documentación (README/docs, CHANGELOG)
- [x] T11 — Suite completa y linters
- [x] T12 — Spec Implementada y Resultado del plan

## Notas
- URL con hash por decisión del usuario.
