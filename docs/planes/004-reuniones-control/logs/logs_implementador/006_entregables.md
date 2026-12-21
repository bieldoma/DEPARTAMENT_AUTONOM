# 006 — Entregables y documentación

- Plan: 004-reuniones-control
- Tarea: T006
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Se añadieron las tablas `documents` y `deliverables` a la migración `002_meetings_clients_deliverables.sql`, ambas con FK a `projects` (`ON DELETE CASCADE`), estados `draft`/`in_review`/`validated`/`delivered` con `CHECK`, `validated_by` contra `agents` en `documents` e índices por proyecto y por (proyecto, estado).

Se creó el módulo `src/server/modules/deliverables/` con las cinco capas y dos modelos: validación en el borde (títol obligatorio, ruta/tipus opcionales, estados cerrados), mapeo BD snake_case a API camelCase, repositorio SQL parametrizado, servicio que exige proyecto existente y registra la validación, controlador `{ data }` y rutas.

Se expusieron `GET/POST/PATCH /api/projects/:id/documents` y `/api/projects/:id/deliverables`. El PATCH acepta el id del registro en la ruta (`/:documentId`, `/:deliverableId`) o en el cuerpo (`id`), porque la spec no lo fijaba. Al pasar a `validated`, el servicio resuelve el agente de Calidad consultando `departments.name = 'Calidad'` y `agents.type = 'head'`; nunca usa un id fijo.

Se creó `DeliverablesView.vue` con selector de proyecto, listas de documentos y lliurables, formularios de alta y botones para poner en revisión, validar y lliurar. Se integró en `App.vue` (menú y rama de vista), `router/index.js` (`/deliverables`), `api.js`, `agency.store.js` y `labels.ca.js`, con textos en catalán.

## Por qué

- La migración 002 ya estaba publicada, pero el encargo y la nota del orquestador indican expresamente que crezca en ese mismo archivo y que solo se aplica entera en BD nueva (CI y verificación); se añadió con `IF NOT EXISTS` para no romper entornos ya migrados.
- El seed de agentes crea «Jefe de Calidad» con `ON CONFLICT (name) DO NOTHING`, así que su id no es estable: se resolvió por departamento + tipo de agente en el repositorio en vez de inventar un id.
- Se siguió el patrón real de `clients` y `projects` (funciones fábrica inyectadas y cableado directo en `app.js`) en vez del archivo `module.js` del ejemplo genérico, que el plan no incluye.
- El nombre de la vista sigue el plan (`DeliverablesView.vue`) y no el `Deliverables.vue` del paso 4 de la spec, según la nota del orquestador.
- El estado comparten ciclo documentos y entregables; se centralizó en `DELIVERABLE_STATUSES` y se reutilizó en `document.model.js` para no duplicar valores.

## Archivos

- creado: `src/server/modules/deliverables/document.model.js`
- creado: `src/server/modules/deliverables/deliverable.model.js`
- creado: `src/server/modules/deliverables/deliverables.repository.js`
- creado: `src/server/modules/deliverables/deliverables.service.js`
- creado: `src/server/modules/deliverables/deliverables.controller.js`
- creado: `src/server/modules/deliverables/deliverables.routes.js`
- creado: `src/client/views/DeliverablesView.vue`
- modificado: `src/server/db/migrations/002_meetings_clients_deliverables.sql`
- modificado: `src/server/app.js`
- modificado: `src/client/services/api.js`
- modificado: `src/client/stores/agency.store.js`
- modificado: `src/client/utils/labels.ca.js`
- modificado: `src/client/router/index.js`
- modificado: `src/client/App.vue`
- incluido del orquestador: `docs/planes/004-reuniones-control/logs/logs_orquestador/007_verificacion-t005-y-encargo-t006.md`
- incluido del orquestador: `docs/planes/004-reuniones-control/plan.md`

## Resultado

Criterio de aceptación cumplido: documentos y entregables se asocian a un proyecto y se marca y valida uno de ellos.

Verificaciones:

- `node --check` OK en los seis archivos nuevos del módulo, en `app.js` y en los cuatro archivos JS de cliente tocados. Sin `=>`, `...`, `.find(`, `forEach` ni ternarios en código nuevo.
- `npm run build` OK: 51 módulos transformados (antes 50).
- `npm run test:backend` con `TEST_DATABASE_URL=postgres://agency:agency@localhost:5432/agency_t006_test` (BD nueva): 43/43 OK. La primera pasada falló 3 tests de `flow-landing`/`encargo-prompts-deliver` por artefactos viejos en `storage/projects/` al reutilizar ids de proyecto tras recrear la BD; al repetir, 43/43 sin cambios de código.
- Smoke HTTP real en BD nueva (`agency_t006_test`, servidor :3011): agente de Calidad id 5; proyecto creado; documento creado en `draft` con `validatedBy` vacío; tras `PATCH ... { status: 'validated' }` quedó `validated=5` (coincide con «Jefe de Calidad»); entregable creado en `draft` y marcado `delivered`; listados devolvieron 1 documento y 1 entregable; estado inválido → 400; proyecto inexistente → 404; PATCH con `id` en el cuerpo → `in_review`.

No se escribieron tests, según el límite de la spec (T008 los crea).

## Problemas y pendientes

- La migración 002 solo crea las nuevas tablas en BD nueva; una BD ya migrada necesita una migración nueva o aplicar el SQL a mano. Queda registrado para T009.
- El PATCH admite dos formas de id por ambigüedad de la spec; conviene que T008 pruebe la forma con id en la ruta, que es la que usa la vista.
- Sin cambios en `src/game/`. La validación de Calidad se resuelve por departamento; si el seed cambiara el nombre del departamento, habría que ajustar la consulta.
