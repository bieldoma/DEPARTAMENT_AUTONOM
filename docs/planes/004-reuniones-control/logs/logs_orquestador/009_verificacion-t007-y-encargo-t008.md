# 009 — Verificación de T007 y encargo de T008

- Plan: 004-reuniones-control
- Tarea: T007 → T008
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-21
- Intento: 1 (T008)

## Qué se hizo

- Leído el resumen y el log del implementador (`logs_implementador/007_notificaciones-historial.md`).
- Comprobados en la API de GitHub los commits de T007 en `plan/004-reuniones-control`: `81105f5` (plan y log del orquestador 008), `2e2c3d4` (backend de notificaciones e historial filtrable), `e28e542` (vistas de notificaciones y actividad), `dbbd7db` (log del implementador).
- Verificado el criterio de aceptación de T007: `node --check` OK, `npm run build` OK (53 módulos), `npm run test:backend` 43/43 en BD nueva `agency_t007_test`, y smoke HTTP real en BD nueva `agency_t007_smoke` (crear autorización → notificación `approval_pending` y evento `approval.created`; bloquear tarea → notificación `task_blocked` y evento `task.updated`; filtros de actividad, marcar leída y 400/404). Sin tests nuevos (T008).
- `plan.md`: T007 marcada `hecha`. T008 delegada en `tester` con la spec `008_tests-sprint-4.md`.

## Por qué

- T007 cumple la spec sin reescribir el bus: se suscribe un listener en `app.js` al bus existente y se amplía `GET /api/activity` con filtros.
- T008 es la tarea de tests del sprint; el tester no puede hacer commit, así que tras su resultado se pedirá el commit/push al implementador.

## Archivos

- modificado: `docs/planes/004-reuniones-control/plan.md` (T007 `hecha`)
- creado: `docs/planes/004-reuniones-control/logs/logs_orquestador/009_verificacion-t007-y-encargo-t008.md`

## Resultado

T007 `hecha`. T008 lanzada.

## Problemas y pendientes

- Nota para T008: usar BD nueva (p. ej. `agency_t008_test`) para backend y para el servidor de la E2E, porque la migración `002_meetings_clients_deliverables.sql` solo aplica entera en BD nueva.
- Pendiente de verificar en navegador: T003 (sala de reuniones) y las vistas de T002/T004/T005/T006/T007; la E2E de la tabla es `gestion.spec.js` (INT-004: crear reunión, aprobar autorización, ver cliente y entregable).
- Nota para T009: la migración 002 no se re-aplica en BD ya migradas; historial limitado a 50 entradas; approvals deja al agente en `waiting_instructions` al resolver.
