# 001 — Reuniones: backend y API

- Plan: 004-reuniones-control
- Tarea: T001
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Migración `002_meetings_clients_deliverables.sql` con `meetings`, `meeting_participants` (con `previous_status`), `meeting_messages` y `tasks.meeting_id`. Módulo `src/server/modules/meetings/` en cinco capas (model, repository, service, controller, routes) y cableado en `app.js` bajo `/api`.

Endpoints: `POST /api/meetings`, `GET /api/meetings`, `GET /api/meetings/:id`, `POST /api/meetings/:id/messages`, `POST /api/meetings/:id/close`. Alta y cierre usan transacción: al crear se guarda el estado previo de cada participante y pasa a `in_meeting`; al cerrar se guardan conclusiones y decisiones, se crean las tareas resultantes en `tasks` y se restauran los estados anteriores. Se emiten `meeting.created`, `meeting.message`, `meeting.closed`, `task.updated` y `agent.updated` por el bus, que el WS difunde. `GET /api/meetings/:id` devuelve la reunión completa con participantes, mensajes y tareas. Validaciones en el modelo con mensajes en catalán; errores `400`, `404` y `409` vía `HttpError`.

## Por qué

- Se sigue el flujo `routes → controller → service → repository → model` y la inyección de dependencias del resto de módulos: el `pool` vive en el repositorio y el `bus` se pasa al servicio.
- `previous_status` se guarda en `meeting_participants` porque el comportamiento exige volver al estado concreto de cada agente, no a un valor fijo.
- Las tareas resultantes son filas reales en `tasks` enlazadas por `meeting_id`; así «guardar y recuperar completo» no depende de un campo JSON duplicado.
- La migración solo depende de `001_init.sql`, según la nota del orquestador: se ordena antes que `002_projects_plan.sql` y no usa `projects.plan`.
- Se reutiliza `mapTask` de `projects/task.model.js` y el nombre de evento `agent.updated` de `agents`, en vez de duplicarlos; T003 puede reaccionar al cambio de estado sin sondear.
- No hay catálogo `src/shared/events.js` en el código actual: los eventos se emiten como cadenas, igual que en los módulos existentes.

## Archivos

- creado: `src/server/db/migrations/002_meetings_clients_deliverables.sql`
- creado: `src/server/modules/meetings/meeting.model.js`
- creado: `src/server/modules/meetings/meetings.repository.js`
- creado: `src/server/modules/meetings/meetings.service.js`
- creado: `src/server/modules/meetings/meetings.controller.js`
- creado: `src/server/modules/meetings/meetings.routes.js`
- modificado: `src/server/app.js` (imports y montaje del router)
- leído: `AGENTS.md`, `docs/informacion_proyecto/workflow.md`, spec `001_reuniones-backend.md`, `plan.md`, módulos `agents`, `projects`, `messages`, `realtime`, `shared`, `db/migrate.js`, `db/pool.js`, `app.js`, `index.js`, migraciones `001`–`004`, referencias de las skills `codigo-biel`, `arquitectura-express-modular`, `postgresql-node`, `websockets-ws` y `git-flow-plan`

## Resultado

Criterio de aceptación: cumplido. En una base `agency_verify` nueva se aplicaron todas las migraciones y un script temporal (no commiteado, usando HTTP real en el puerto 3100) verificó 18 comprobaciones: alta con participantes, estados `in_meeting`, dos mensajes, cierre con conclusiones/decisiones y una tarea, recuperación completa por `GET /:id`, estados restaurados, tarea enlazada al proyecto y a la reunión, listado, `400`/`404`/`409` y los cinco tipos de evento. Sin tests permanentes: T008 es del tester. `node --check` pasa en los seis archivos JS tocados; sin `=>`, `...`, `forEach`, `.find` ni ternarios en código nuevo.

## Problemas y pendientes

- La `main` local estaba 81 commits por detrás de `origin/main` y no tenía `003_revisions.sql`, que la nota del orquestador da por existente. La rama se recreó desde `main` actualizada (`8131cd5`); el primer commit (`129f934`) reaplica los dos archivos del orquestador. No se usaron `reset`, `rebase`, `merge` ni `stash`.
- Nombres de payload acordados por esta tarea (la spec no los fija): `participantIds` en el alta; `conclusions`, `decisions`, `tasks` y `projectId` opcional en el cierre. Si el cierre no envía `projectId`, se usa el de la reunión; sin ninguno y con tareas, responde `400`.
- El mismo archivo de migración está previsto para T005 (clientes) y T006 (entregables): si ya se aplicó en una BD, añadir tablas requiere migración nueva o BD nueva.
- Quedan T002 (vista), T003 (oficina) y el resto del plan; esta tarea no tocó interfaz.
