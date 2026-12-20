# Módulo orchestration

## Responsabilidad

Puente entre el backend y OpenCode: lanzar agentes, recibir sus eventos y guardar la trazabilidad (quién encargó, quién ejecutó, resultado y quién validó).

## Especificación

- Los agentes son los archivos de `.opencode/agents/`; no se crean agentes en tiempo de ejecución. Los subagentes de un departamento son ejecuciones con un perfil existente y el contexto del proyecto.
- Jerarquía: CEO → jefe de departamento (6) → subagentes.
- Cada ejecución guarda: encargado por, ejecutado por, validado por, proyecto, tarea, estado, mensajes y resultado.
- Traduce la actividad real del agente a los estados de la oficina: disponible, trabajando, investigando, programando, diseñando, revisando, en reunión, esperando instrucciones, bloqueado, finalizado, error.
- Un cambio pedido por el propietario (prompt al CEO) se registra como revisión del encargo y se asigna al departamento afectado.
- El mecanismo de lanzamiento (SDK o CLI de OpenCode) se decide en la spec del sprint 1.

## Flujo

1. El CEO recibe el encargo.
2. Crea el plan y asigna a los jefes.
3. El jefe lanza subagentes.
4. Cada cambio de estado se guarda y se emite por `realtime`.
5. El jefe valida; el CEO presenta el resultado.

## Permisos

- Solo el backend lanza agentes. La interfaz no ejecuta agentes.
- Las acciones sensibles pasan por `approvals` antes de ejecutarse.

## Estado actual

2026-12-20 — plan 001-fundacion-agencia (T008): `src/server/modules/orchestration/` declara el flujo por etapas `intake → plan → delegate → execute → validate → deliver` (`flow.js`) y el flujo de negocio "prompt de empresa → landing page con 3D" (`FLOW_TEMPLATE`) como dato, sin ejecutarlo. `runner.js` define `run(agentName, prompt, context)` con un runner de prueba fijo, inyectable en `createApp(db, bus, options)`. `POST /api/projects/:id/plan` recorre el flujo con el runner, crea tareas y deja el proyecto en `delivered`; trazabilidad `requestedBy`, `executedBy`, `validatedBy` en tareas, eventos y migración `004`. Pendiente (plan 002): runner real de OpenCode y ejecución de `FLOW_TEMPLATE`.

2026-12-20 — plan 002-landing-3d (T001, T005, T006): `opencode-runner.js` lanza agentes declarados con `opencode run --agent <name> <prompt>` (timeout 60 s, fallback `cmd.exe` en Windows, devuelve `{ status, result, executedBy }` o error en catalán) y `runner.js` elige runner según `ORCHESTRATION_RUNNER` (`test` por defecto, `opencode`). `POST /api/encargos` con `{ prompt }` ejecuta `FLOW_TEMPLATE` mediante `runEncargo`: crea proyecto y conversación con el CEO (`createFromPrompt`), seis tareas (una por departamento), campo `agent` por etapa, ensambla la landing en `storage/projects/<id>/landing/` con `orchestration/utils/landing.js` (sustitución de marcadores con escape HTML, `{{MODEL_GLB}}` → `../3d/model.glb`), emite eventos `flow.*` y, tras dos intentos fallidos, deja la tarea `bloqueada`. Un mensaje del propietario al CEO sobre un proyecto con landing registra una revisión (migración `003_revisions.sql`, tabla `revisions`: `project_id`, `department_id`, `task_id`, `prompt`, `reason`, `status`, `version`, `artifact_path`), el runner o unas palabras clave eligen departamento y se genera `storage/projects/<id>/landing/v2`, `v3`… Nota conocida: `writeLanding` con versión mayor que 1 reescribe el `index.html` canónico con el texto del cambio.

2026-12-20 — plan 008-encargo-runner-real: `opencode-runner.js` lee `ORCHESTRATION_TIMEOUT_MS` en cada ejecución (entero positivo, techo 600000 ms, por defecto 300000 ms). `POST /api/encargos` tiene contrato condicional: con `ORCHESTRATION_RUNNER=opencode` responde `202 { data: { projectId, status: 'running' } }` y ejecuta el flujo en segundo plano (`startEncargo`, errores capturados y logueados); con cualquier otro runner (incluido `test` e inyecciones) mantiene el `200` síncrono. Si el flujo termina con tareas `bloqueada`, el proyecto queda `blocked` (no `delivered`) y el progreso se deriva de las tareas `hecha`. El frontend acepta el 202 y sigue el avance por eventos `flow.*`. Tests: `tests/backend/opencode-runner.test.js` y `tests/backend/encargo-runner-real.test.js` (30 tests backend en total).

2026-12-20 — plan 009-ci-e2e-y-runner: `opencode-runner.js` usa `spawn` con `stdin.end()` inmediato (causa de los bloqueos: `opencode run` esperaba EOF en stdin), captura stdout/stderr y, al vencer `ORCHESTRATION_TIMEOUT_MS`, mata el árbol con `taskkill /T /F /PID` en Windows (SIGTERM fuera). `playwright.config.js` usa `workers: 1` para que los E2E no se pisen la BD `agency_test`. Tests: 38 backend (8 nuevos `T005-` en `opencode-runner.test.js`).

2026-12-20 — plan 010-landing-estudio: `runEncargo` construye un prompt por etapa (`planPrompt`, `stagePrompt`, `validatePrompt`) con el encargo original, el departamento y título, qué debe producir el agente y las rutas bajo `storage/projects/<id>/` (brand, landing, 3d, qa, README), con prohibición de tocar otros proyectos; `utils/landing.js` exporta `projectPath()`. En `deliver`, si ya existe `storage/projects/<id>/landing/index.html` se conserva (artefacto = carpeta `landing`) y la plantilla solo se escribe como respaldo. `agency.store.js` fusiona los mensajes cargados por `id` para que una carga antigua no pise el mensaje recién enviado. Tests: `tests/backend/encargo-prompts-deliver.test.js` (41 backend en total).
