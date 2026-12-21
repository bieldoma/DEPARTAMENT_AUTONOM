# 001 — Tests del sprint 5

- Plan: 005-recursos-animaciones
- Tarea: T006
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Se escribieron los dos tests de la tabla de tests del plan:

- `tests/backend/office-subagents.test.js` (Vitest + PostgreSQL real, prefijo `T006-`): comprueba que un subagente con tarea abierta aparece en `GET /api/office/state` (array `subagents`, forma exacta del contrato y `agents` con `sprite: null`), que desaparece al pasar su tarea a `hecha`, que con varias tareas sigue hasta cerrar la última (sin duplicarse) y que sin tareas abiertas no aparece.
- `tests/e2e/office-anim.spec.js` (Playwright, `INT-005`): la oficina carga el manifiesto v3, los 6 tilesets y las 48 hojas de animación con HTTP 200 y sin assets fallidos; al crear un subagente en PostgreSQL y asignarle una tarea por API, `task.updated` recarga el estado, el subagente llega a `subagents` y su sprite en Phaser es seleccionable (abre «Fitxa de l'agent» con su nombre y «Departament: Análisis»); al cerrar la tarea desaparece de `subagents`. Sin errores de consola ni de página.

Se ejecutó la suite completa de backend en BD nueva (`56/56`) y la suite E2E completa en BD nueva (`7/7`), además de la verificación de interfaz en Chromium real contra `http://localhost:3100/office` (servidor de la app con BD de prueba nueva).

## Por qué

- Los tests usan la API, la BD y la interfaz reales, sin mocks; cada test crea valores únicos y borra solo lo suyo en `afterEach` (tareas, proyectos, agentes y eventos/notificaciones desde el inicio del test).
- El backend inserta subagente, proyecto y tarea directamente en PostgreSQL porque no hay API de alta de subagentes; el E2E crea el subagente en BD y el proyecto/tarea por API para que el backend emita `task.updated` y se compruebe la aparición dinámica del sprite.
- La posición del sprite del subagente se calcula con el contrato actual de `OfficeScene.js` (hueco 0 de `SUBAGENT_SLOTS` sobre la mesa de `department-1`: 165−60, 344+40 = 105, 384) y el clic va al centro de la caja del sprite, como en `office.spec.js`.
- `agency_test` y el entorno local no sirven para E2E: el puerto 3000 está ocupado por el backend del propietario (BD `agency`) y el 5173 por otro proyecto; además la sesión trae `DATABASE_URL` de otro proyecto (`test:test`). Se creó la BD fresca `agency_t006_e2e_test` y un config temporal en `tests/e2e/` con `baseURL` `http://localhost:3100`, `PORT=3100` y `reuseExistingServer: false`; el config temporal y las BD temporales se borraron al terminar.
- Playwright MCP no está disponible en esta sesión (no hay namespace `playwright`; `browsermcp` responde «No browser is connected»), como ya se registró en el plan 004. La comprobación manual se hizo con Chromium real mediante la API de Playwright desde un script temporal en `tests/e2e/`, borrado tras usarlo.

## Archivos

- creado: `tests/backend/office-subagents.test.js`
- creado: `tests/e2e/office-anim.spec.js`
- creado: `docs/planes/005-recursos-animaciones/logs/logs_tester/001_tests-sprint-5.md`
- leído: `AGENTS.md`, `workflow.md`, `stack.md`, `plan.md`, `specs/006_tests-sprint-5.md`, `tests/backend/office.test.js`, `tests/backend/helpers/db.js`, `tests/e2e/office.spec.js`, `tests/e2e/gestion.spec.js`, `tests/e2e/base.spec.js`, `playwright.config.js`, `vitest.config.js`, `package.json`, migración `001_init.sql`, `migrate.js`, módulos `office` y `projects` (service/repository/model), `src/client/stores/office.store.js`, `OfficeView.vue`, `useWebSocket.js`, `src/game/scenes/OfficeScene.js`, `BootScene.js`, `entities/AgentSprite.js`, `systems/OfficeLayout.js`, `src/game/main.js`, `public/assets/office-manifest.json`, logs `logs_implementador/002` y `003`, `logs_agente-phaser/002`, `logs_tester/001` del plan 004 y skills de vitest, playwright-e2e y codigo-biel.

## Resultado

Criterio de aceptación: **cumplido**. Todos los tests de la tabla de tests del plan pasan.

Comandos y resultados:

- `node --check tests/backend/office-subagents.test.js` → OK.
- `npx vitest run tests/backend/office-subagents.test.js` → **1 archivo, 3 tests pasados** (contra `agency_test`).
- `docker exec agency-pg psql -U agency -d postgres -c "CREATE DATABASE agency_t006_backend_test OWNER agency"` + `TEST_DATABASE_URL=postgres://agency:agency@localhost:5432/agency_t006_backend_test npm run test:backend` → **16 archivos, 56 tests pasados** (BD nueva, incluye los 3 tests nuevos).
- `node --check tests/e2e/office-anim.spec.js` → OK.
- BD nueva `agency_t006_e2e_test` + config temporal (puerto 3100): `npx playwright test office-anim.spec.js --reporter=list` → **1 passed (5.0s)**; primera pasada falló en `beforeAll` por el `DATABASE_URL` heredado (`test:test`), resuelto exportando `DATABASE_URL` de la BD de prueba (no es fallo de la app).
- Suite E2E completa en otra BD nueva (`agency_t006_e2e_test` recreada): `npx playwright test --reporter=list` → **7 passed (52.5s)**: base, gestión (2), landing-3d (2), office-anim y office.
- Sin `=>`, `...`, `.forEach(`, `.find(`, ternarios ni `require(` en los dos archivos nuevos.

### Verificación de interfaz · INT-005 · 2026-12-21

- Rol: tester
- URL: `http://localhost:3100/office` y `http://localhost:3100/agent` (backend Express en :3100 con la BD nueva `agency_t006_e2e_test`, SPA servida desde `dist/client`).
- Criterio: la oficina carga tilesets y animaciones y muestra un subagente al asignársele una tarea.
- Pasos: 1) abrir `/office` y esperar el canvas y los assets; 2) insertar en PostgreSQL «Subagent MCP …» (`type='subagent'`, `status='working'`, departamento «Análisis») y crear proyecto por `POST /api/projects`; 3) crear tarea asignada por `POST /api/projects/:id/tasks` (`assigneeId` del subagente, `status='todo'`); 4) esperar la recarga de `GET /api/office/state` y clicar en el hueco del sprite del subagente (escena 105, 384); 5) volver a la oficina y cerrar la tarea con `PATCH /api/tasks/:id` `{status:'hecha'}`; 6) esperar la recarga de estado y volver a clicar en el mismo punto.
- Esperado: manifiesto v3 con tiles, furniture y animaciones; 6 tilesets y 48 hojas de animación con HTTP 200; subagente listado en `subagents`; clic abre la fitxa con su nombre; al cerrar la tarea desaparece del estado y el clic ya no abre ninguna fitxa.
- Observado: `MANIFEST version=3 tiles=6 furniture=13 animations=6`; `CANVAS {"width":960,"height":640}`; `ASSETS tilesets=6 animSheets=48 failed=0 total=75`; `STATE tasca creada status=201 subagents=1 subagent={"id":"23","name":"Subagent MCP 473b7184","department":"Análisis","status":"working","roomId":"department-1","position":null,"sprite":null}`; `CLICK subagent url=http://localhost:3100/agent pathname=/agent h2=Subagent MCP 473b7184 deptVisible=1`; `CLOSE task status=200 subagentStillListed=false`; `CLICK_AFTER_REMOVE url=http://localhost:3100/office`; `ERRORS console=[] page=[]`.
- Veredicto: PASA (verificación manual con API de Playwright; el test versionado `INT-005` repite el recorrido con los mismos datos y localizadores contra :3100 y pasa).
- Datos sintéticos: subagente, proyecto, tarea y eventos borrados tras la verificación; BD temporales `agency_t006_e2e_test` y `agency_t006_backend_test` eliminadas; script y config temporales borrados.

## Problemas y pendientes

- No hay fallos de aplicación imputables a T006.
- Aviso de entorno (no de la app): el `DATABASE_URL` heredado en la sesión apunta a otra BD (`test:test`); los specs E2E leen `DATABASE_URL` si existe, así que en local hay que exportar la de la BD de prueba. En CI no está definido y usa `agency_test`.
- El backend del propietario en :3000 y el Vite del 5173 no se tocaron; el E2E del proyecto usa :3000, por lo que en local no se debe ejecutar `npm run test:e2e` con ese servidor arrancado y `reuseExistingServer` activo (usaría la BD `agency` del propietario).
