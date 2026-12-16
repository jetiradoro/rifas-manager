# Plan 001: Landing pública de rifa

| Campo | Valor |
|---|---|
| Funcionalidad | specs/001-landing-publica-rifa/spec.md (versión 1.0) |
| Fecha | 2026-12-16 |
| Estado | Completado |

## Contexto
Landing pública `/tickets/:slug` de solo consulta, con enlace compartible desde la tarjeta de rifa, endpoint público sin datos de personas, refresco configurable y rate limit.

## Estado actual
- `rifas-api/prisma/schema.prisma`: `Rifa` sin slug (name único). `RifasService`/`RifasController` en `src/rifas/`.
- Guards globales JWT/Roles; `@Public()` en `src/auth/decorators/public.decorator.ts`.
- App: router hash (`src/router/`), guard que redirige a `/` si logueado en ruta `public` salvo `allowAuthenticated`. `boot/axios.ts` notifica errores globalmente. `src/config.ts` con runtime config.
- `RifaItem.vue` muestra Editar/Eliminar solo a admin.

## Solución propuesta
- Columna `Rifa.slug` única (migración con backfill), fija tras crear.
- Endpoint `GET /public/rifas/:slug` con `select` explícito (RN-02), `@Public()` y throttling 60/min.
- Landing con composable `usePublicRifa` que hace diff por número (sin recrear lista), polling encadenado pausado en pestaña oculta, cliente axios sin interceptor de error.
- URL con hash (`/#/tickets/slug`) por decisión del usuario; `@nestjs/throttler` aprobado.

### Ficheros
| Fichero | Acción |
|---|---|
| `rifas-api/prisma/schema.prisma` + migración | modificar/crear |
| `rifas-api/src/common/utils/slug.ts` (+spec) | crear |
| `rifas-api/src/rifas/rifas.service.ts` (+spec) | modificar |
| `rifas-api/src/rifas/public-rifas.controller.ts` (+spec) | crear |
| `rifas-api/src/rifas/rifas.module.ts`, `app.module.ts` | modificar |
| `rifas-app/src/config.ts`, `utils/helpers.ts`, `.env.example`, `quasar.config.ts`, `docker/rifas/rifas-app/init-container.sh` | modificar |
| `rifas-app/src/router/routes.ts` | modificar |
| `rifas-app/src/modules/rifas/components/RifaItem.vue`, `PublicLinkDialog.vue` | modificar/crear |
| `rifas-app/src/modules/public/{pages,components,composables}` | crear |

## Estrategia de tests
- Unitarios API con Jest (`npm test`). App sin framework de tests: lógica pura aislada + validación en navegador.

## Documentación a actualizar
README/docs, CHANGELOG, spec.md.

## Riesgos y consideraciones
- Migración sobre datos existentes (probar en BD local). IP real tras proxy para rate limit.

## Resultado
Cierre: 2026-12-16. Desviaciones:
- `slug` queda nullable y el backfill se hace en `RifasService.onModuleInit` (usa `slugify`
  con acentos), no en SQL ni con `NOT NULL`.
- Añadido `app.set('trust proxy', 1)` en `main.ts` para la IP real del rate limit.
- Tests de app: sin framework; lógica pura (`publicTickets.ts`) verificada con un script puntual.
- Pendiente: validación visual en navegador (no hay herramienta de navegador en la sesión).
