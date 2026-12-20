# 001 — Tests del sprint 1 (Vitest + Playwright)

- Plan: 001-fundacion-agencia
- Tarea: T010
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo
Escribí el helper de BD de prueba (`tests/backend/helpers/db.js`) y los 6 tests de backend del plan, más `tests/e2e/base.spec.js` (INT-001). Todos los tests pasan:
`npm run test:backend` (6 archivos, 15 tests) y `npm run test:e2e` (1 test) en verde. También verifiqué la interfaz con el MCP de navegador disponible (`browsermcp`, Chrome): panell, agents, projectes i xat amb el CEO.

El helper fuerza la BD `agency_test` (rechaza cualquier URL cuyo nombre no acabe en `_test`), aplica migraciones y seed una vez por proceso (con advisory lock), usa un pool de una sola conexión para que los eventos del bus queden escritos antes de la limpieza y limpia solo filas propias en `afterEach`. La BD de desarrollo (`agency`) no se tocó (comprobado antes/después: 10 proyectos, 7 agentes, 285 eventos).

## Por qué
- Los tests de backend montan la app real (`createApp`) sobre un servidor HTTP efímero y hablan con `fetch`; el runner de orchestration se inyecta con un runner falso que registra llamadas, sin tocar código de la app.
- `tests/e2e/base.spec.js` limpia por `pg` (no hay endpoint DELETE de proyectos ni de conversaciones) usando `DATABASE_URL` o, si falta, `agency_test`; borra solo el proyecto, mensaje, conversación y eventos creados por el test.
- La verificación MCP se hizo con `browsermcp` (no hay MCP de Playwright expuesto en este entorno) en el puerto 3100: en el Chrome del usuario había un service worker de otro proyecto en `localhost:3000` que interceptaba la página. Los datos sintéticos de la verificación MCP se borraron con `psql`.

## Archivos
- creado: `tests/backend/helpers/db.js`
- creado: `tests/backend/agents.test.js` (T003: seed CEO + 6 jefes + 6 departamentos, GET por id, 404/400)
- creado: `tests/backend/projects.test.js` (T005: proyecto, tareas, subtarea, dependencias, progreso, validaciones)
- creado: `tests/backend/approvals.test.js` (T006: crear pendiente + agente en espera, aprobar/rechazar, doble resolución 409, validaciones)
- creado: `tests/backend/messages.test.js` (T007: conversación CEO, mensajes owner/agent, historial cronológico, validaciones, /api/activity)
- creado: `tests/backend/orchestration.test.js` (T008: flujo encàrrec → CEO → jefe → ejecutor → validació → entrega con runner falso, trazabilidad y eventos `flow.*`; declaración `FLOW_TEMPLATE`)
- creado: `tests/backend/realtime.test.js` (T004: `hello` y evento `task.updated` al crear y cambiar una tarea)
- creado: `tests/e2e/base.spec.js` (INT-001)
- creado: `docs/planes/001-fundacion-agencia/logs/logs_tester/001_tests-sprint-1.md`
- leído: `src/server/app.js`, `src/server/index.js`, `src/server/config/*`, `src/server/db/*`, `src/server/realtime/*`, `src/server/shared/*`, todos los módulos de `src/server/modules/*`, `src/client/**`, `playwright.config.js`, `vitest.config.js`, `package.json` y `.github/workflows/ci.yml`

## Comandos ejecutados
1. `docker exec agency-pg psql -U agency -d postgres -c "CREATE DATABASE agency_test;"` → `CREATE DATABASE` (la BD de prueba no existía).
2. `npm run test:backend` → `Test Files 6 passed (6) · Tests 15 passed (15)`.
3. `npm run build` → build de Vite correcto (`dist/client/index.html`).
4. `npx playwright install chromium` → navegador Chromium 1260 instalado (no estaba; es entorno local, no cambia el repo).
5. `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'; npm run test:e2e` → `1 passed (3.1s)` (test `INT-001-recórre el panell, els agents, els projectes i el xat amb el CEO`).
6. `npm run test:e2e` sin `DATABASE_URL` (para documentar el riesgo de entorno) → falla: el servidor no conecta a PostgreSQL (`SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`; migraciones y seed fallan; `/api/*` da 500) y el test falla en `getByRole('heading', { name: 'CEO', level: 2 })`. Es fallo de entorno, no de la app.
7. Estado de `agency_test` tras las ejecuciones: 0 proyectos, 0 tareas, 0 conversaciones, 0 mensajes, 0 eventos, 7 agentes (seed). `agency` (desarrollo) intacta.
8. Escaneo de reglas `codigo-biel` en los tests: sin `=>`, spread, `.forEach(`, `.find(`, `require(` ni ternarios.

## Verificación MCP · INT-001 · 2026-12-20
- Rol: tester
- Herramienta: `browsermcp` (Chrome; no hay MCP de Playwright expuesto en el entorno)
- URL: `http://localhost:3100/` → `/agents` → `/projects` → `/ceo-chat` (servidor `node src/server/index.js` con `DATABASE_URL=postgres://agency:agency@localhost:5432/agency_test`, `PORT=3100`; el 3000 estaba interceptado por un service worker ajeno en el Chrome del usuario; no se desregistró)
- Criterio: INT-001 — dashboard, agentes, proyectos y chat CEO en el navegador
- Pasos: 1) abrir `/`; 2) pulsar "Agents"; 3) pulsar "Projectes", rellenar "Nom (obligatori)" = "Projecte MCP-001" y "Client" = "Client MCP", pulsar "Crear projecte"; rellenar "Títol (obligatori)" = "Tasca MCP-001", "Prioritat" = high, pulsar "Crear tasca"; 4) pulsar "Xat amb el CEO", rellenar "Missatge" = "Missatge MCP-001", pulsar "Envia"
- Esperado: panell amb resum i connexió en temps real; llista d'agents amb CEO + 6 jefes; projecte creat (0 %) amb la tasca "Pendent — Alta"; missatge enviat visible com a "Propietari"
- Observado: `/` mostra "Connectat en temps real", "Projectes: 0", "Tasques: 0", "Agents: 7", "Disponible: 7"; `/agents` mostra CEO i els 6 caps amb departament i estat "Disponible"; `/projects` mostra "Projecte creat correctament.", "Projecte MCP-001 — Planificat — 0 %" i "Tasca MCP-001 — Pendent — Alta" i "Tasca creada correctament."; `/ceo-chat` mostra "Propietari 20/12/26 14:47" i el cos "Missatge MCP-001"
- Evidencia: texto de las cuatro vistas (sin capturas)
- Limpieza: proyecto, tarea, missatge y conversa borrados de `agency_test` (tablas vacías salvo el seed de 7 agentes)
- Veredicto: PASA

## Resultado
Criterio de aceptación: cumplido con el entorno indicado.
- `npm run test:backend`: 6 archivos, 15 tests, todos en verde.
- `npm run test:e2e`: 1 test INT-001 en verde ejecutado con `DATABASE_URL=postgres://agency:agency@localhost:5432/agency_test` en el shell.
- No se modificó código de la aplicación ni ningún criterio de aceptación.

## Problemas y pendientes
- **Riesgo de entorno en CI (no es bug de la app):** `.github/workflows/ci.yml` no define `DATABASE_URL` para el paso `npm run test:e2e`. El servidor e2e hereda el entorno y, sin `DATABASE_URL`, `src/server/config/database.js` no pasa `connectionString` y `pg` usa sus valores por defecto (usuario/BD locales sin contraseña): el servidor arranca pero no conecta a PostgreSQL (`SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`), `/api/health` da 503 y el test falla. Reproducir: `npm run test:e2e` sin `DATABASE_URL`. Con `DATABASE_URL=postgres://agency:agency@localhost:5432/agency_test` pasa. Fuera de mi alcance editar `playwright.config.js` o `ci.yml`; lo decide el orquestador (p. ej. exportar `DATABASE_URL` en el workflow o leer un valor por defecto de pruebas en el servidor).
- **Riesgo en entornos sin `agency_test`:** `npm run test:backend` necesita PostgreSQL accesible en `localhost:5432` con la BD `agency_test` (se puede sobreescribir con `TEST_DATABASE_URL`, siempre acabada en `_test`). En local ya está creada; en CI la crea el servicio `postgres`.
- En local hizo falta `npx playwright install chromium` para `npm run test:e2e` (en CI ya lo hace el workflow).
- Los tests de orchestration cambian el estado de los agentes del seed a `finished`/`working`/`reviewing` y los restauran a `available` en `afterEach`; no los ejecutan en paralelo con otros tests que dependan del estado de los agentes del seed.
