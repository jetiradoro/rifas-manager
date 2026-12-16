# Spec: Landing pública de rifa

| Campo | Valor |
|---|---|
| Versión | 1.0 |
| Última modificación | 2026-12-16 |
| Estado | Implementada |
| Resumen del último cambio | Versión inicial: landing pública de solo consulta por rifa, enlace compartible desde la tarjeta y refresco automático configurable. |

## Objetivo

Ofrecer una URL pública, sin login, donde cualquiera consulte el estado (libre, reservado, pagado) de los números de una rifa concreta, sin poder navegar por la web ni ver datos de personas.

## Alcance

**Cubre:**
- Botón "Enlace público" en la tarjeta de rifa (visible para admin y usuarios normales) con diálogo: URL completa, Copiar, Compartir (nativo móvil si el navegador lo soporta) y Abrir en pestaña nueva.
- Slug único por rifa, guardado en BD, fijo tras su creación; migración que lo genera para las rifas existentes.
- Landing `/tickets/:slug` pública, de solo lectura, con buscador y filtro por estado.
- Endpoint público `GET /public/rifas/:slug` sin datos de personas, con rate limit.
- Refresco automático cada N segundos, configurable (por defecto 5).

**No cubre:**
- SEO / Open Graph, QR, edición manual o regeneración del slug.

## Actores / roles

- **Visitante anónimo**: consulta la landing.
- **Admin / usuario normal logueado**: obtiene y comparte el enlace público desde la tarjeta.

## Casos de uso

### CU-01 — Obtener el enlace público
- **Como** usuario logueado **quiero** copiar/compartir/abrir el enlace de una rifa **para** difundirlo.
- **Flujo:** pulsar "Enlace público" en la tarjeta → diálogo con la URL `{origen app}/tickets/{slug}` → Copiar / Compartir / Abrir.

### CU-02 — Consultar números
- **Como** visitante **quiero** ver el estado de los números **para** saber cuáles están libres.
- **Flujo:** abrir la URL → cabecera + cuadrícula de tickets; usar buscador y filtro por estado.
- **Errores:** slug inexistente → "Rifa no encontrada", sin navegación.

### CU-03 — Actualización en vivo
- La página consulta la API cada N s y pinta solo los tickets cuyo estado cambió, sin recrear la lista (no se pierde el scroll). Contadores y filtros activos se recalculan.

## Reglas de negocio

- **RN-01:** El slug se deriva del nombre (minúsculas, sin acentos, guiones), es único, se genera al crear la rifa y no cambia al renombrarla. Colisiones: sufijo `-2`, `-3`…
- **RN-02:** La respuesta pública nunca incluye ids de persona, nombres, emails, teléfonos ni observaciones.
- **RN-03:** Los ganadores se muestran solo con premio y número de ticket.
- **RN-04:** Intervalo de refresco = `VITE_PUBLIC_REFRESH_SECONDS` (runtime config o `.env`), defecto 5, mínimo 2; valor inválido → 5.
- **RN-05:** El polling se pausa con la pestaña oculta y se reanuda al volver; ante error conserva los datos y reintenta.
- **RN-06:** Rate limit en el endpoint público: 60 peticiones/minuto por IP.

## Datos

- `Rifa.slug` (string único, nullable en BD; se rellena al arrancar la API para rifas antiguas). Respuesta pública: `{ name, fecha, n_prizes, prizes: [{ order, name?, ticketNumber }], tickets: [{ number, status }] }`.

## Interfaz / comportamiento visible

- Landing sin layout de gestión (sin menú ni enlaces). Cabecera: nombre, fecha, contadores libres/reservados/pagados, premios con número ganador.
- Tickets con forma de boleto compacto, solo número y color (gris libre, naranja reservado, verde pagado), no clicables, sin tooltips, checks ni filtro por persona.
- Buscador por número (coincidencia parcial) y filtro por estado (todos/libres/reservados/pagados). Responsive.

## Criterios de aceptación

- [x] Un visitante sin sesión abre `/tickets/{slug}` y ve los números con sus colores.
- [x] La respuesta pública no contiene datos de personas.
- [x] Un cambio de estado de un ticket se refleja en ≤ intervalo configurado sin recargar ni perder el scroll.
- [x] El filtro activo sigue siendo correcto tras la actualización.
- [x] El intervalo se puede cambiar por variable de entorno / runtime config.
- [x] Rifas existentes tienen slug tras la migración; renombrar una rifa no cambia su slug.

## Fuera de alcance / pendiente de decidir

- SEO/Open Graph, QR, edición manual del slug.
