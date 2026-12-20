# 006 — Approvals: modelo y API de autorizaciones

- Plan: 001-fundacion-agencia
- Tarea: T006
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se creó el módulo `approvals` con las cinco capas de la spec: `approval.model.js` (constantes de los seis tipos y los tres estados, validación pura en el borde y mapeo snake_case → camelCase), `approvals.repository.js` (SQL parametrizado: `list`, `findById`, `create` y `resolve`), `approvals.service.js` (orchestración, `HttpError`, emisión al bus y cambio de estado del agente), `approvals.controller.js` y `approvals.routes.js`. Se montó el router en `app.js` bajo `/api` con el `pool` y el `bus` inyectados.

Rutas: `POST /api/approvals`, `GET /api/approvals?status=pending`, `POST /api/approvals/:id/approve`, `POST /api/approvals/:id/reject`. Al crear, el service llama a `agentsService.changeStatus(agentId, { status: 'waiting_instructions' })`, que emite `agent.updated`; la alta emite `approval.created` y cada resolución emite `approval.resolved`. La resolución es atómica (`UPDATE ... WHERE id = $1 AND status = 'pending' RETURNING`), guarda `resolved_at` y distingue 404 (no existe) de 409 (ya resuelta).

Se añadió la migración `003_approvals_type.sql`: la tabla `approvals` de `001_init.sql` no tenía la columna `type`, y el `CHECK` de `agents.status` no admitía `waiting_instructions`. No se reescribieron `001` ni `002`.

## Por qué

- La spec exige `type` con lista cerrada de seis valores y el alumno de `001_init.sql` solo guardaba `action`, `reason`, `context` y `status`; se añadió la columna con `CHECK` y `DEFAULT 'expense'` para las filas ya existentes, según autoriza el encargo. Tampoco existía el estado `waiting_instructions` ni en la BD ni en `AGENT_STATUSES`, así que se ampliaron ambos: sin eso, `changeStatus` habría devuelto 400 y la BD habría rechazado el `UPDATE`. Se reutilizó `changeStatus` en lugar de escribir SQL directo, como pide el encargo.
- `context` es `NOT NULL DEFAULT '{}'::jsonb`: el modelo inicializa siempre `context: '{}'` para que una petición sin el campo no envíe `NULL`. La primera verificación detectó este fallo y se corrigió antes de repetirla.
- Se reutilizó el patrón de `projects` y `agents`: funciones declaradas en fábricas, `asyncHandler`, respuestas `{ data }`, mensajes de error en catalán y códigos en inglés. Los eventos se usan como literales (`approval.created`, `approval.resolved`) porque T001 no dejó `src/shared/events.js` y los módulos anteriores hacen lo mismo.
- No se creó `approvals.module.js`: el cableado de este plan vive en `app.js`, igual que en T003/T005. No se tocó la interfaz (plan 004) ni se escribieron tests (la spec lo prohíbe).
- La verificación fue un script desechable en `%TEMP%/opencode` (fuera del repo) contra `agency-pg`, con servidor HTTP efímero, `fetch` y un suscriptor directo al bus. Los datos de prueba se borraron al final y el agente recuperó su estado original.

## Archivos

- creado: `src/server/modules/approvals/approval.model.js`
- creado: `src/server/modules/approvals/approvals.repository.js`
- creado: `src/server/modules/approvals/approvals.service.js`
- creado: `src/server/modules/approvals/approvals.controller.js`
- creado: `src/server/modules/approvals/approvals.routes.js`
- creado: `src/server/db/migrations/003_approvals_type.sql`
- modificado: `src/server/app.js`
- modificado: `src/server/modules/agents/agent.model.js`
- creado: `docs/planes/001-fundacion-agencia/logs/logs_implementador/006_approvals.md`
- leído: `AGENTS.md`, `docs/planes/001-fundacion-agencia/specs/006_approvals.md`, `docs/planes/001-fundacion-agencia/plan.md`, `docs/informacion_proyecto/modulos/approvals.md`, `docs/informacion_proyecto/workflow.md`, `.opencode/agents/implementador.md`, `src/server/app.js`, `src/server/modules/agents/agents.service.js`, `src/server/modules/agents/agent.model.js`, `src/server/modules/agents/agents.repository.js`, `src/server/modules/agents/utils/agent.mapper.js`, `src/server/modules/projects/projects.service.js`, `src/server/modules/projects/projects.controller.js`, `src/server/modules/projects/projects.routes.js`, `src/server/modules/projects/project.model.js`, `src/server/db/migrations/001_init.sql`, `src/server/db/migrations/002_projects_plan.sql`, `src/server/db/migrate.js`, `src/server/realtime/bus.js`, `src/server/shared/validate.js`, `src/server/shared/errors.js`, `src/server/shared/http-error.js`, `src/server/shared/async-handler.js`, `src/server/config/env.js`, `src/server/index.js`, `package.json`, `.env.example`, referencias de `arquitectura-express-modular`, `postgresql-node`, `websockets-ws`, `git-flow-plan` y `codigo-biel`
- incluido sin modificar: `docs/planes/001-fundacion-agencia/plan.md`, `docs/planes/001-fundacion-agencia/logs/logs_orquestador/005_t005-projects.md`

## Resultado

Criterio de aceptación: **cumplido**. Script desechable contra PostgreSQL real (`agency-pg`): las migraciones aplicaron `003` y la columna `type` quedó presente; `POST /api/approvals` devolvió 201 con `status: pending`, `type: deploy` y `context` persistido; `GET /api/approvals?status=pending` incluyó el registro; el agente pasó a `waiting_instructions`; `approve` devolvió 200 con `status: approved` y `resolvedAt` no nulo; un segundo `approve` y un `reject` posterior devolvieron 409; otra autorización se rechazó con 200 y `status: rejected`; un `type` inválido devolvió 400 y un id inexistente 404. El bus capturó `approval.created`, `approval.resolved` y `agent.updated`. `node --check` pasó en los siete archivos JavaScript tocados y el escaneo no encontró `=>`, `...`, `.forEach(`, `.find(`, `require(` ni ternarios en el código nuevo.

## Problemas y pendientes

- No se restaura el estado del agente al resolver: la spec solo pide guardar `resolvedAt`, no indica a qué estado volver. Si el plan 004 necesita devolverlo a `available`, se añadirá allí.
- Las FK inválidas (`agentId`/`projectId` inexistentes) terminan en 500 del manejo central, igual que en T003/T005; la conversión a 400 `INVALID_REFERENCE` no está en esta spec.
- `resolvedBy` existe en la BD pero no se expone ni se rellena: la spec no lo incluye entre los campos de la autorización.
- La interfaz de aprobar/rechazar sigue pendiente del plan 004.
