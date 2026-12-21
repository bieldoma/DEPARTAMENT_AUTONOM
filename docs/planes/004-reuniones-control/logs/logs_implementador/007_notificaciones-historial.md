# 007 — Notificaciones e historial de actividad

- Plan: 004-reuniones-control
- Tarea: T007
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Se añadió la tabla `notifications` a `002_meetings_clients_deliverables.sql` con `CREATE TABLE IF NOT EXISTS`, `kind` restringido a cuatro valores, FK a `projects`, `agents` y `tasks`, `is_read`/`read_at` e índices por lectura y por proyecto. Solo se aplica entera en base de datos nueva, según la nota del orquestador.

Se creó el módulo `src/server/modules/notifications/` con las cinco capas: el modelo decide qué eventos requieren atención del propietario y construye el aviso en catalán; el repositorio hace SQL parametrizado; el servicio registra los eventos del bus, lista notificaciones y marca la lectura; el controlador y las rutas exponen `GET /api/notifications` y `POST /api/notifications/:id/read`.

En vez de tocar los servicios de `approvals` y `projects`, `app.js` suscribe un listener al bus ya existente. Los eventos `approval.created`, `task.updated` con estado `blocked`, `project.updated` con estado `delivered`/`done` y `revision.created` generan una notificación. El bus sigue persistiendo por su cuenta en `events`, así que cada una de esas acciones deja también su entrada en el historial. No se reescribió el bus.

Se amplió el endpoint `GET /api/activity` que ya existía en el módulo `messages`: acepta `projectId` y `agentId` opcionales, valida que sean ids positivos y filtra por las columnas dedicadas o, si están vacías, por el `payload` JSONB (donde el bus guarda `projectId`/`agentId`). La respuesta rellena esos campos desde el payload cuando la columna está a null.

Se crearon `NotificationsView.vue` (listado, etiqueta del tipo, fecha, botó «Marca com a llegida» y estat «Llegida») y `ActivityView.vue` (historial cronológico con selectores de projecte i agent). Se integraron en `App.vue` (menú, badge de no llegides y rama de vista), `router/index.js` (`/notifications`, `/activity`), `api.js`, `agency.store.js` (estado, carga, lectura, recàlcul per esdeveniment) y `labels.ca.js`. Los textos visibles están en catalán.

## Por qué

- El bus ya emite y persiste todos los eventos relevantes (`approval.created` y `task.updated` entre ellos); suscribirse a él evita cambiar las firmas públicas de los servicios de T001 y mantiene una sola fuente de eventos.
- No se duplicó el historial: la entrada en `events` la escribe el bus, y el módulo nuevo solo añade el aviso. Por eso no se insertan filas extra en `events`.
- El filtro del historial se puso en `/api/activity` porque ya existía y era el único lector de `events`; crear un segundo endpoint habría dejado dos caminos para lo mismo. Se anota aquí esta decisión.
- Las columnas `agent_id`/`project_id` de `events` quedan a null cuando persiste el bus; por eso el SQL y el mapeo usan el payload como respaldo sin tocar `bus.js`.
- Los nombres de las vistas siguen el plan (`ActivityView.vue`) y no el `Activity.vue` del paso 3 de la spec, como indicaba el encargo.

## Archivos

- incluido del orquestador: `docs/planes/004-reuniones-control/logs/logs_orquestador/008_verificacion-t006-y-encargo-t007.md`
- modificado: `docs/planes/004-reuniones-control/plan.md` (T006 `hecha`, del orquestador)
- modificado: `src/server/db/migrations/002_meetings_clients_deliverables.sql`
- creado: `src/server/modules/notifications/notification.model.js`
- creado: `src/server/modules/notifications/notifications.repository.js`
- creado: `src/server/modules/notifications/notifications.service.js`
- creado: `src/server/modules/notifications/notifications.controller.js`
- creado: `src/server/modules/notifications/notifications.routes.js`
- modificado: `src/server/app.js`
- modificado: `src/server/modules/messages/messages.repository.js`
- modificado: `src/server/modules/messages/messages.service.js`
- modificado: `src/server/modules/messages/messages.controller.js`
- creado: `src/client/views/NotificationsView.vue`
- creado: `src/client/views/ActivityView.vue`
- modificado: `src/client/App.vue`
- modificado: `src/client/router/index.js`
- modificado: `src/client/services/api.js`
- modificado: `src/client/stores/agency.store.js`
- modificado: `src/client/utils/labels.ca.js`

## Resultado

Criterio de aceptación cumplido: al crear una autorización aparece una notificación `approval_pending` y una entrada `approval.created`; al bloquear una tarea aparece `task_blocked` y una entrada `task.updated`.

Verificaciones:

- `node --check` OK en los catorce archivos JS tocados. Sin `=>`, `...`, `.find(`, `forEach` ni ternarios en código nuevo (se corrigió un ternario del repositorio antes del primer commit del backend).
- `npm run build` OK: 53 módulos transformados (antes 51).
- `npm run test:backend` con `TEST_DATABASE_URL=postgres://agency:agency@localhost:5432/agency_t007_test` (BD nueva): 43/43 OK.
- Smoke HTTP real en BD nueva `agency_t007_smoke` (servidor :3012): `health=true`; proyecto y agente creados por seed; `POST /approvals` → 1 notificación (`approval_pending`) y historial con `approval.created`; `POST /projects/1/tasks` y `PATCH /tasks/1 { status: 'blocked' }` → 2 notificaciones (`task_blocked`, `approval_pending`) e historial con `task.updated`; `GET /activity?projectId=1` devolvió 3 entradas y `?agentId=1` devolvió 1; `POST /notifications/1/read` dejó `isRead=true` con `readAt`, y `?unread=true` devolvió 1; filtro inválido → 400 y notificación inexistente → 404.

No se escribieron tests, según el límite de la spec (T008 los crea).

## Problemas y pendientes

- El badge de no llegides se actualiza por WebSocket para los eventos atendidos; si se crea una notificación por otra vía sin evento, hace falta recargar.
- El historial está limitado a las 50 entradas más recientes, igual que el endpoint previo; no se amplió el límite porque la spec no lo pide.
- La migración 002 solo se aplica entera en BD nueva; en entornos ya migrados la tabla `notifications` no aparecerá sin migración adicional (fuera de este plan).
- Queda para T008 cubrir los endpoints nuevos y la navegación a las dos vistas en la E2E.
