# 001 — Tests del plan 008

- Plan: 008-encargo-runner-real
- Tarea: T002
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Tests de backend nuevos para T001 (prefijo `T001-` por convención del proyecto, ya que cubren los criterios de la tarea implementada). Se crearon dos archivos y no se tocó ningún test ni código existente.

- `tests/backend/opencode-runner.test.js` (4 tests): intercepta `node:child_process` con `vi.mock` para no lanzar `opencode` y comprueba el `timeout` pasado a `execFile`. Sin `ORCHESTRATION_TIMEOUT_MS` → 300000 ms; valores válidos (`1000`, `45000`, `299999`) se aplican en cada ejecución; vacío/espacios/`abc`/`0`/`-5`/`1.5` → 300000 ms; techo 600000 ms con `600000`, `600001`, `9999999`. Verifica también comando, argumentos y resultado `done`.
- `tests/backend/encargo-runner-real.test.js` (3 tests): servidor de prueba con runner inyectado controlable (retardo y agentes que fallan) usando PostgreSQL `agency_test`.
  - `ORCHESTRATION_RUNNER=opencode` + runner inyectado con 40 ms de retardo: `POST /api/encargos` → 202 `{ data: { projectId, status: 'running' } }` sin campo `project`; el proyecto todavía no está `delivered` justo después; se sondea `GET /api/projects/:id` hasta `delivered` con `progress: 100`; 6 tareas `hecha`; eventos `flow.intake, flow.plan, flow.delegate, flow.execute, flow.validate, flow.deliver` en orden y `flow.deliver` con `status: 'delivered'` y `landing`.
  - `ORCHESTRATION_RUNNER=opencode` + `agente-diseno` devolviendo error de timeout: proyecto `blocked` (no `delivered`) con `progress: 83` (5 de 6 `hecha`), 1 tarea `bloqueada` con el error literal, evento `flow.blocked` y `flow.deliver` último con `status: 'blocked'`.
  - `ORCHESTRATION_RUNNER=test` + runner inyectado: `POST /api/encargos` → 200 síncrono con `delivered`, `progress: 100`, 6 tareas `hecha` y `stages`. Confirma que el camino 200 no cambia (los tests existentes de `flow-landing.test.js` siguen intactos y en verde).

## Por qué

- El timeout de `opencode-runner.js` es interno (`readTimeout` no se exporta): se captura la opción `timeout` que llega a `execFile` `mockeando` `node:child_process` en el test unitario, sin ejecutar el binario real.
- En el test de 202 el retardo del runner inyectado hace observable que la respuesta llega antes de terminar el flujo y que el contrato HTTP es solo de aceptación. Los estados finales se comprueban por la API y los eventos `flow.*` por la tabla `events`, igual que los tests existentes.
- Limpieza en `afterEach` copiada del patrón de `flow-landing.test.js`: borra eventos del proyecto, proyecto (cascada de conversaciones), carpeta `storage/projects/<id>` y restaura agentes/eventos de agente. No se toca la BD `agency`.

## Archivos

- creado: `tests/backend/opencode-runner.test.js`
- creado: `tests/backend/encargo-runner-real.test.js`
- creado: `docs/planes/008-encargo-runner-real/logs/logs_tester/001_tests.md`
- leído: `docs/planes/008-encargo-runner-real/plan.md`
- leído: `docs/planes/008-encargo-runner-real/logs/logs_implementador/001_timeout-y-encargo.md`
- leído: `docs/planes/008-encargo-runner-real/logs/logs_implementador/002_encargo-async.md`
- leído: `src/server/modules/orchestration/opencode-runner.js`, `orchestration.service.js`, `orchestration.controller.js`, `runner.js`, `flow.js`
- leído: `tests/backend/orchestration.test.js`, `tests/backend/flow-landing.test.js`, `tests/backend/helpers/db.js`
- leído: `src/server/app.js`, `src/server/realtime/bus.js`, `src/server/modules/projects/projects.service.js`, `projects.repository.js`, `project.model.js`

## Resultado

Criterio de aceptación: cumplido.

Comandos ejecutados (desde la raíz del repo):

- `node --check tests/backend/opencode-runner.test.js` y `node --check tests/backend/encargo-runner-real.test.js` → OK (sin salida).
- `npx vitest run tests/backend/opencode-runner.test.js tests/backend/encargo-runner-real.test.js` → 7/7 en verde.
- `npm run test:backend` → `Test Files 10 passed (10)`, `Tests 30 passed (30)` (23 previos + 7 nuevos), 2,86 s.
- `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'; $env:CI='1'; npm run test:e2e` → `3 passed (4,9 s)` (usa el servidor que arranca Playwright en `http://localhost:3000`).

No se usó Playwright MCP contra la interfaz: los cambios de T001 son backend (`/api/encargos`, timeout del runner y estado del proyecto); la UI solo consume el 202 vía store, sin criterio de interfaz nuevo en T002, y el E2E existente (`tests/e2e/landing-3d.spec.js`, INT-002) queda cubierto por el comando anterior.

Entorno: se detuvo el servidor de desarrollo que ocupaba `:3000` (PID 37360, `node src/server/index.js` con runner `test` y BD `agency`) para que Playwright pudiera levantar el suyo con `CI=1`. Playwright lo cerró al terminar; `:3000` queda libre. El `http-server` de `:8080` (PID 34192) no se tocó. No se tocó la BD `agency`.

## Problemas y pendientes

- No se ha detectado ningún fallo de la aplicación: todos los criterios de T001 verificados pasan con los tests.
- Pendiente: el implementador debe commitear los tres archivos de arriba (el plan quedó con cambios no commiteados de otros roles: `docs/planes/008-encargo-runner-real/plan.md` y `logs/logs_orquestador/`, no tocados por el tester). Si se quiere el servidor de desarrollo en `:3000` para pruebas manuales, hay que relanzarlo.
- T003 revisión.
