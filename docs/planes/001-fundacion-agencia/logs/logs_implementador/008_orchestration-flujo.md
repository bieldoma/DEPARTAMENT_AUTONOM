# 008 — Orchestration: flujo declarado y runner inyectable

- Plan: 001-fundacion-agencia
- Tarea: T008
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Declaré el flujo operativo (`intake → plan → delegate → execute → validate → deliver`) y el flujo de negocio `FLOW_TEMPLATE` ("prompt de empresa → landing page con 3D") como dato, sin ejecutarlo. Añadí `runner.js` con la interfaz `run(agentName, prompt, context)` y un runner de prueba de resultado fijo, inyectable desde `createApp(database, bus, options)`. `POST /api/projects/:id/plan` recorre las seis etapas: crea tareas desde la respuesta del runner en `plan`, mueve los agentes de estado con `agents.service.js`, valida y entrega con el proyecto en `delivered`. La trazabilidad `requestedBy`/`executedBy`/`validatedBy` viaja en cada tarea y en cada evento `flow.*`, y se persiste en columnas nuevas de `tasks` y `events` (migración `004`).

## Por qué

- El runner se inyecta como tercer parámetro opcional de `createApp` para no romper los llamadores existentes (`createApp(pool, bus)`) y para que el plan 002 pueda sustituirlo por el de OpenCode.
- `FLOW_TEMPLATE` no se importa desde el runner ni desde el servicio: solo se expone como dato (`getFlow()`), cumpliendo que no se ejecuta en este sprint.
- `tasks.validated_by` ya existía como FK a `agents`; no lo reescribí. El nombre del validador se guarda en `validated_by_name` y se mapea como `validatedBy` en la API; en `events` sí se añadió `validated_by` de texto porque no existía.
- El bus ya persistía `payload`; reutilicé esas claves camelCase para llenar las columnas de trazabilidad sin cambiar su firma `emit(event, payload)` ni duplicar inserciones.
- Las etapas `intake`/`deliver` usan el bus real inyectado; los cambios de estado de agentes pasan por `agents.service.js` para que se emita `agent.updated`.
- No usé `approvals.service.js` ni `messages.service.js`: ninguna etapa declarada en la spec pide autorización sensible ni chat, y añadirlos habría ampliado el alcance.

## Archivos

- creado: `src/server/modules/orchestration/flow.js`
- creado: `src/server/modules/orchestration/runner.js`
- creado: `src/server/modules/orchestration/utils/trace.js`
- creado: `src/server/modules/orchestration/orchestration.service.js`
- creado: `src/server/modules/orchestration/orchestration.controller.js`
- creado: `src/server/modules/orchestration/orchestration.routes.js`
- creado: `src/server/db/migrations/004_orchestration_traceability.sql`
- modificado: `src/server/app.js` (tercer parámetro opcional, cableado del router y del runner)
- modificado: `src/server/realtime/bus.js` (columnas de trazabilidad en el evento persistido)
- modificado: `src/server/modules/projects/task.model.js` (campos y mapeo de trazabilidad y resultado)
- modificado: `src/server/modules/projects/tasks.repository.js` (columnas nuevas en `SELECT`/`INSERT`/`UPDATE`)
- creado: `docs/planes/001-fundacion-agencia/logs/logs_implementador/008_orchestration-flujo.md`
- incluido sin modificar: `docs/planes/001-fundacion-agencia/plan.md`, `docs/planes/001-fundacion-agencia/logs/logs_orquestador/007_t007-messages.md`
- leído: `AGENTS.md`, `docs/planes/001-fundacion-agencia/specs/008_orchestration-flujo.md`, `docs/planes/001-fundacion-agencia/plan.md`, `docs/informacion_proyecto/modulos/orchestration.md`, `docs/plan.md`, `docs/informacion_proyecto/workflow.md`, `.opencode/agents/implementador.md`, `src/server/app.js`, `src/server/index.js`, `src/server/modules/projects/projects.service.js`, `projects.repository.js`, `tasks.repository.js`, `task.model.js`, `project.model.js`, `projects.controller.js`, `projects.routes.js`, `src/server/modules/agents/agents.service.js`, `agents.repository.js`, `agents.seed.js`, `agent.model.js`, `utils/agent.mapper.js`, `src/server/modules/approvals/approvals.service.js`, `src/server/modules/messages/messages.service.js`, `messages.repository.js`, `src/server/realtime/bus.js`, `src/server/db/migrate.js`, `src/server/db/pool.js`, migraciones `001`–`003`, `src/server/shared/errors.js`, `http-error.js`, `async-handler.js`, `validate.js`, `src/server/config/env.js`, `config/database.js`, `package.json`, `.env.example`, referencias de `codigo-biel`, `arquitectura-express-modular`, `postgresql-node`, `websockets-ws` y `git-flow-plan`

## Resultado

Criterio de aceptación: cumplido. Verificado contra `agency-pg` con un script desechable fuera del repo (`%TEMP%/opencode/verify_t008.mjs`): el runner por defecto creó 6 tareas con `requestedBy=owner`, `executedBy=ejecutor`, `validatedBy` y `departmentId` reales, todas en `hecha` con resultado, proyecto en `delivered`, 6 etapas recorridas y eventos `flow.*` con trazabilidad en columnas y en `payload`; los agentes CEO y jefes terminaron en `finished`. También se comprobó el runner inyectado (3 llamadas, 1 tarea) y el rechazo 400 de un id inválido. Sin tests escritos y sin llamadas a OpenCode ni a LLM. `node --check` y la revisión de prohibiciones de `codigo-biel` pasan en todos los archivos tocados.

## Problemas y pendientes

- El resultado de ejecución queda en el evento `flow.execute` (el campo `result` de la tarea se sobrescribe con el texto de validación); si el plan 002 necesita ambos, añadir un campo propio.
- `validatedBy` en la API sale de `validated_by_name` porque `tasks.validated_by` es una FK numérica heredada; la FK sigue sin rellenarse desde este flujo.
- Los eventos del bus se persisten sin `await` (comportamiento previo): `/api/activity` puede tardar unos milisegundos en reflejarlos; ya lo anotó el orquestador en T007.
- La ejecución real de `FLOW_TEMPLATE` y el runner de OpenCode corresponden al plan 002.
