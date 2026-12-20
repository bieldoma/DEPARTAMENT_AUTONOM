# 002 — Encargo asíncrono con el runner real

- Plan: 008-encargo-runner-real
- Tarea: T001
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Aplicada la decisión (a) del orquestador: contrato condicional según `ORCHESTRATION_RUNNER`. Con `test` (y cualquier runner que no sea `opencode`) `POST /api/encargos` sigue devolviendo 200 con el resultado final completo; con `opencode` devuelve 202 con `{ data: { projectId, status: 'running' } }` y el flujo continúa en segundo plano.

- `orchestration.service.js`: `runEncargo(input, existingProject)` acepta un proyecto ya creado (sin cambiar su firma pública para los llamadores actuales). Nuevo `startEncargo(input)`: valida, crea el proyecto, lanza `runEncargo` en segundo plano con `catch(logBackgroundError)` y devuelve el identificador con estado `running`. Los eventos `flow.*` siguen emitiéndose igual; el error de la promesa se escribe en la consola del servidor.
- `orchestration.controller.js`: si `process.env.ORCHESTRATION_RUNNER === 'opencode'` usa `startEncargo` y responde 202; si no, mantiene el camino 200 anterior. No se mide el tiempo de ejecución.
- `agency.store.js` (`createEncargo`): si llega `result.projectId` sin `result.project`, fija `encargoProjectId` y `flowProjectId`, muestra el aviso «Encàrrec acceptat. El CEO està preparant el pla i les tasques.», refresca proyectos/conversas/mensajes y no accede a campos del resultado final. El camino 200 intacto.
- `CeoChatView.vue`: importa `DepartmentProgress` y lo muestra cuando hay `flowProjectId`, para seguir el avance por departamento que llega por WS. Textos en catalán.

## Por qué

- La decisión (a) preserva los tests existentes (`tests/backend/flow-landing.test.js` y `tests/e2e/landing-3d.spec.js`, que fuerzan el runner `test`) y evita que la petición con el runner real se quede colgada más de 5 minutos.
- El aviso del store y el componente de progreso evitan leer `result.project`/`result.tasks`/`result.landing` en la respuesta 202, que no los contiene.
- Se mantiene el cambio anterior de `opencode-runner.js` (timeout configurable, defecto 300000 ms) y de `runEncargo` (proyecto `blocked` si hay tareas `bloqueada`, progreso derivado de tareas `hecha`).

## Archivos

- modificado: `src/server/modules/orchestration/orchestration.service.js`
- modificado: `src/server/modules/orchestration/orchestration.controller.js`
- modificado: `src/client/stores/agency.store.js`
- modificado: `src/client/views/CeoChatView.vue`
- creado: este log

## Resultado

Criterio de aceptación: cumplido. Verificado con `node --check` en los tres JS tocados, `npm run build` (29 módulos, OK), `npm run test:backend` (8 archivos, 23/23) y `npm run test:e2e` con `DATABASE_URL=.../agency_test` y `CI=1` (3/3 en 13,1 s). Los tests existentes no se modificaron. Se dejó el servidor de desarrollo en :3000 arrancado con `ORCHESTRATION_RUNNER=test` y `DATABASE_URL=postgres://agency:agency@localhost:5432/agency` (`/api/agents` → 200) y la landing en :8080 viva (200).

## Problemas y pendientes

- Para usar el camino 202 hay que arrancar el servidor con `ORCHESTRATION_RUNNER=opencode`; el estado final se consulta en `GET /api/projects/:id` y en las tareas, y el avance llega por WS.
- T002 debe cubrir explícitamente ambos contratos (200 con `test`, 202 con `opencode`) y el timeout con `ORCHESTRATION_TIMEOUT_MS` distinto del defecto.
- Falta repetir el prompt de la cafetería con el runner real y el timeout ampliado para ver si los agentes llegan a terminar y si el proyecto queda `delivered` o `blocked`.
