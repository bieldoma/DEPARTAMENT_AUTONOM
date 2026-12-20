# 015 — T007 reabierta tras el intento 1 de T008

- Plan: 002-landing-3d
- Tarea: T007 y T008
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

- Lectura del resumen del tester y de su log `docs/planes/002-landing-3d/logs/logs_tester/001_tests-sprint-2.md` (intento 1 de T008).
- Resultado de T008: `npm run test:backend` en verde (8 archivos, 23 tests); `npm run test:e2e` con `DATABASE_URL` de `agency_test` → 2 pasan (INT-001 e INT-002) y 1 falla (`T007-llança l'encàrrec des del xat, mostra el progrés per departament i registra la revisió`).
- Causa del fallo: dos bugs en `src/client/stores/agency.store.js` (no es un fallo del test):
  1. `onFlowEvent` compara `typeof payload.projectId === 'number'`, pero los eventos `flow.*` llevan `projectId` como string (BIGINT de PostgreSQL) → `flowProjectId` queda `null` y `DepartmentProgress.vue` no muestra la etapa actual. Mismo patrón en `handleEvent` para `revision.created` / `revision.updated`, que no refrescan las revisiones por WebSocket.
  2. `loadTasks` compara `task.projectId !== Number(projectId)` (string frente a número) → las tareas del proyecto se duplican en `store.tasks` y los contadores por departamento salen doblados.
- Reabierta T007 en `docs/planes/002-landing-3d/plan.md` (línea 62) y T008 (línea 63), para reejecutar T008 cuando el arreglo esté integrado.
- Delegada la corrección al implementador en la misma sesión de T007 (`ses_d6bd0b168ffe4VFw3Vj5bjaPTC`), con la nota concreta: corregir ambos puntos sin debilitar aserciones ni tocar los tests, y commitear en un commit aparte los archivos que el tester dejó sin commitear (`tests/backend/design.test.js`, `tests/backend/flow-landing.test.js`, `tests/e2e/landing-3d.spec.js`, `tests/e2e/fixtures/model.glb`, `docs/planes/002-landing-3d/logs/logs_tester/001_tests-sprint-2.md`).

## Por qué

- El criterio de aceptación de T007 incluye «estado y último resultado de cada departamento en tiempo real»; con el bug de tipos el progreso por WebSocket no se refleja y los contadores son incorrectos.
- El tester no tiene permiso de escritura en git, así que sus archivos quedan sin commitear y los integra el implementador.
- No se escala al analista: la causa está identificada y acotada por el tester.

## Archivos

- modificado: `docs/planes/002-landing-3d/plan.md` (T007 y T008 en `reabierta`)
- leído: `docs/planes/002-landing-3d/logs/logs_tester/001_tests-sprint-2.md`

## Resultado

- Criterio de T007: no cumplido (reabierta por bugs de identidad string/número en el store).
- Criterio de T008: no cumplido (1 de 3 tests E2E falla por los bugs de T007). Sin cambios en los tests.
- Intento 1 de 2 de la reapertura de T007.

## Problemas y pendientes

- Tras el arreglo y el commit de los tests, reejecutar T008 (segundo encargo al tester).
- Observación para el revisor (sin aserción): `src/server/modules/orchestration/utils/landing.js` con `version > 1` reescribe `landing/index.html` canónico con el texto del cambio como nombre de empresa, perdiendo el prompt original.
- Entorno: `npm run test:e2e` en local necesita exportar `DATABASE_URL` de `agency_test`; la plantilla de landing depende de jsDelivr.
- Pendientes heredados: rama por defecto de GitHub en `plan/001-fundacion-agencia`; logs del cierre 001 sin commitear; auth Stitch del propietario; MCP Blender sin escuchar en 9876.
