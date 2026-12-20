# 001 — Verificación de T001 y encargo de T002 (tests)

- Plan: 008-encargo-runner-real
- Tarea: T001 y T002
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Verificado T001 (commits `5d52999` y `3a22bc6` en `plan/008-encargo-runner-real`, sesión `ses_d6b7e4221ffeDApxDv36LX602J`):

- `opencode-runner.js`: timeout configurable con `ORCHESTRATION_TIMEOUT_MS` (entero positivo, techo 600000 ms, por defecto 300000 ms).
- `orchestration.service.js`: `startEncargo(input)` crea proyecto y lanza `runEncargo` en segundo plano; si hay tareas `bloqueada` el proyecto queda `blocked` (no `delivered`).
- `orchestration.controller.js`: con `ORCHESTRATION_RUNNER=opencode` responde `202 { data: { projectId, status: 'running' } }` y el flujo sigue en segundo plano; con cualquier otro runner (incluido `test` e inyecciones) se mantiene el `200` síncrono; tests existentes sin tocar.
- `agency.store.js` (`createEncargo`) y `CeoChatView.vue`: aceptan el 202 sin `project` y muestran `DepartmentProgress` con `flowProjectId`.
- Verificado por el implementador: `node --check`, `npm run build`, backend 23/23, E2E 3/3 (`CI=1`, BD `agency_test`). Servidores `:3000` (runner `test`) y `:8080` en marcha.

Decisión del orquestador para el contrato: opción (a) condicional, para no modificar los tests existentes de T005/T006/INT-002.

## Por qué

La prueba real con `ORCHESTRATION_RUNNER=opencode` (proyecto 16) bloqueó las 6 tareas por el timeout de 60 s y dejó el POST colgado; el plan 008 corrige timeout, estado y respuesta.

## Archivos

- modificado: `docs/planes/008-encargo-runner-real/plan.md` (T001 `hecha`)
- creado: `docs/planes/008-encargo-runner-real/logs/logs_orquestador/001_verificacion-t001-y-encargo-t002.md`

## Resultado

T001 `hecha`. Delegada T002 (tests) al subagent `tester`: tests de backend para `ORCHESTRATION_TIMEOUT_MS` (por defecto 300 s y valor inválido) y para el contrato del 202 con runner real inyectado; sin modificar los tests existentes; log en `docs/planes/008-encargo-runner-real/logs/logs_tester/001_tests.md`; no corrige código.

## Problemas y pendientes

- Falta revalidar con el prompt de la cafetería con `ORCHESTRATION_RUNNER=opencode` (ya con 300 s) y ver si `agente-diseno` usa las herramientas `open-design*`.
- Tras T002: T003 revisión, merge y CI.
