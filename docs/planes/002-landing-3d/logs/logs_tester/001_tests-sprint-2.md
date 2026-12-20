# 001 — Tests del sprint 2

- Plan: 002-landing-3d
- Tarea: T008
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Escribí los tres archivos de test de la tabla del plan y los ejecuté:

- `tests/backend/design.test.js` (4 tests `T002-`): brandbook y diseño se registran como documentos del proyecto (`POST /api/projects/:id/design`), validación de `type`, `fileName` y `content` sin escribir en disco, y 404/400 de proyecto inexistente o id inválido. Limpieza de proyecto, eventos y carpeta `storage/projects/<id>` en `afterEach`.
- `tests/backend/flow-landing.test.js` (4 tests): `T005-` flujo completo con `ORCHESTRATION_RUNNER=test` (`POST /api/encargos` → proyecto entregado, conversación CEO con el prompt, seis tareas, una por departamento, con jefe y agente declarados, progreso 100, eventos `flow.*`, landing ensamblada sin marcadores en `storage/projects/<id>/landing/` y `data-model="../3d/model.glb"`); `T005-` rechazo de encargo vacío; `T006-` cambios del propietario (revisión v2 asignada a Creativo, tarea de revisión, `landing/v2`; segundo cambio v3 asignado a Diseño 3D, `landing/v3`; listado en `GET /api/projects/:id/revisions`); `T006-` rechazo de cambio en proyecto sin landing. Restaura estado de agentes, borra filas propias y carpeta en `afterEach`.
- `tests/e2e/landing-3d.spec.js`: test `INT-002-` (landing generada con `POST /api/encargos`, servida por un servidor estático mínimo del test, canvas WebGL, modelo `.glb` cargado y cero errores de consola o de página) y test `T007-` adicional (opcional pedido por el orquestador: encargo desde `/ceo-chat`, cambio al CEO, pestaña de progreso por departamento y pestaña de revisiones). Fixture `tests/e2e/fixtures/model.glb` (modelo de prueba de T003, cubo glTF 2.0 de 1992 bytes) copiado al proyecto como lo haría el departamento 3D.

El resultado del test adicional `T007-` es **FALLA por dos bugs de la aplicación en T007** (no del test); el resto pasa. Ver "Problemas y pendientes".

## Por qué

- Backend contra PostgreSQL real (`agency_test`) con la app real levantada por `startTestServer` y sin inyectar runner: se fija `ORCHESTRATION_RUNNER=test` en `beforeAll` para no lanzar nunca OpenCode. Los `runEncargo` reales del test usan `testRunner` (se comprueba porque el evento `flow.plan` trae `'Execució simulada correctament.'`).
- El backend no sirve `storage/`, así que INT-002 abre la landing con un servidor estático efímero en `127.0.0.1` dentro del propio spec (sin tocar `src/`). El `.glb` de fixture evita el 404 del modelo, que en el flujo real deja el departamento 3D.
- `T007-` es cobertura opcional añadida en E2E; no se debilita quitando aserciones para que pase en verde (regla: no cambiar el criterio para que un test pase).

## Archivos

- creado: `tests/backend/design.test.js`
- creado: `tests/backend/flow-landing.test.js`
- creado: `tests/e2e/landing-3d.spec.js`
- creado: `tests/e2e/fixtures/model.glb`
- creado: `docs/planes/002-landing-3d/logs/logs_tester/001_tests-sprint-2.md`
- leído: `AGENTS.md`, `workflow.md`, spec `008_tests-sprint-2.md`, `plan.md`, `.opencode/agents/tester.md`, skills `vitest`, `playwright-e2e`, `codigo-biel` y sus referencias, logs `logs_implementador/002,003,006,007,008,009` y `logs_orquestador/014`, y código de `design`, `design-3d`, `orchestration`, `projects`, `messages`, `agents`, `realtime`, `shared`, `src/client/**`, `templates/landing/**`, `tests/**`, `playwright.config.js`, `vitest.config.js`, `.github/workflows/ci.yml`
- no tocado: `src/**`, `plan.md` y cambios ajenos sin commitear

## Comandos ejecutados

1. `npm run test:backend` (línea base antes de escribir tests) → `Test Files 6 passed (6) · Tests 15 passed (15)`.
2. `npx vitest run tests/backend/design.test.js tests/backend/flow-landing.test.js --reporter=verbose` → `Test Files 2 passed (2) · Tests 8 passed (8)`:
   - `T002-registra el brandbook com a document del projecte`
   - `T002-registra el disseny de la web amb el nom de fitxer indicat`
   - `T002-valida el tipus, el nom del fitxer i el contingut del document`
   - `T002-retorna 404 si el projecte no existeix i 400 si l'identificador no és vàlid`
   - `T005-executa l'encàrrec amb el runner de prova: projecte, sis tasques per departament, progrés i landing`
   - `T005-rebutja un encàrrec buit sense crear cap projecte`
   - `T006-registra els canvis del propietari, assigna el departament i incrementa la versió`
   - `T006-rebutja el canvi d'un projecte sense landing`
3. `npm run test:e2e` sin variables → fallo de **entorno**, no de la app: el shell hereda `DATABASE_URL=postgresql://test:test@127.0.0.1:5432/iatrading_test` (de otro proyecto) y `playwright.config.js` la propaga al `webServer` y a los specs (`password authentication failed for user "test"`). Mismo caso del intento 1 del sprint 1: localmente hay que ejecutar el e2e con la BD `agency_test`.
4. `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'; npm run test:e2e` → `2 passed, 1 failed (16.2s / 9.1s)`:
   - `✓ INT-001-recórre el panell, els agents, els projectes i el xat amb el CEO`
   - `✓ INT-002-la landing generada es obre amb el canvas WebGL i sense errors de consola`
   - `✘ T007-llança l'encàrrec des del xat, mostra el progrés per departament i registra la revisió` (ver abajo)
   - Antes de ejecutar paré un servidor huérfano `node src/server/index.js` (PID 32972, padre muerto, apuntaba a la BD de desarrollo `agency` con 10 proyectos) que ocupaba el puerto 3000; Playwright arrancó su propio servidor con `agency_test`. No se modificó la BD `agency`.
   - Sonda temporal (spec copiado y borrado) sin las aserciones de etapa y de número de tareas: el resto del recorrido `T007-` pasa (estado `Fet`, 100 %, pestaña Revisions amb «Versió 2 · Feta · Creativo»).
5. `npm run test:backend` completo final → `Test Files 8 passed (8) · Tests 23 passed (23)` (15 previos + 8 nuevos).
6. `node --check` en los tres archivos → OK; escaneo de `codigo-biel` → sin `=>`, `...`, `.forEach(`, `.find(`, `require(` ni ternarios nuevos.
7. Limpieza comprobada tras las ejecuciones: en `agency_test` solo queda el proyecto 58 preexistente (residuo de una verificación anterior que no es mío) y los 7 agentes en `available`; en `storage/projects/` solo `1, 59, 60, 67` (residuos previos intactos).

## Verificación Playwright · INT-002 · 2026-12-20

- Rol: tester (no hay servidor MCP de Playwright expuesto en este entorno; la verificación se ejecuta con Chromium real mediante el test versionado `npm run test:e2e`)
- URL: `http://localhost:3000` (app e2e con `agency_test`; `POST /api/encargos` con prompt `Empresa de jardins <uuid8>`) y `http://127.0.0.1:<puerto efímero>/landing/index.html` (servidor estático del test sobre `storage/projects/<id>/landing/`, con `3d/model.glb` copiado)
- Criterio: INT-002 — la landing generada se abre y muestra la escena 3D (canvas WebGL), sin errores de consola
- Pasos: 1) `POST /api/encargos`; 2) copiar `tests/e2e/fixtures/model.glb` a `storage/projects/<id>/3d/model.glb`; 3) abrir `/landing/index.html`; 4) esperar la respuesta 200 de `/3d/model.glb`; 5) comprobar título y `h1` con el prompt, secciones «Serveis» y «Contacte», canvas `role=img` «Escena tridimensional de l'empresa» con `data-model="../3d/model.glb"`; 6) esperar a que el canvas deje la medida por defecto (300×150) y pase a la del renderer; 7) leer `gl.getParameter(gl.VERSION)`; 8) comprobar que no hay errores de consola ni `pageerror`
- Esperado: canvas WebGL visible con la escena renderizada, modelo `.glb` cargado (HTTP 200) y cero errores de consola
- Observado: título y `h1` con el prompt; canvas visible con contexto WebGL (versión no vacía) y ancho de buffer > 300; `.glb` 200; `consoleErrors = []` y `pageErrors = []`
- Evidencia: test `INT-002-la landing generada es obre amb el canvas WebGL i sense errors de consola` en verde (7.9 s en frío con descarga de Three.js desde jsDelivr; 0.7 s en lanzamientos posteriores)
- Veredicto: **PASA**

## Resultado

Criterio de aceptación: **cumplido para los tests de la tabla del plan; la suite e2e queda roja por el test adicional `T007-`, que destapa dos bugs de la app en T007.**

- `tests/backend/design.test.js`: 4/4 en verde.
- `tests/backend/flow-landing.test.js`: 4/4 en verde (cubre también las revisiones recomendadas por T006).
- `tests/e2e/landing-3d.spec.js`: `INT-002-` en verde; `T007-` en rojo por bugs de la app (no del test; no se ha tocado `src/`).
- `npm run test:backend`: 8 archivos, 23 tests en verde.
- `npm run test:e2e` (con `DATABASE_URL` de `agency_test`): 2 pasan, 1 falla.
- No he hecho commit ni push (permisos del rol tester): los archivos de test y este log quedan sin commitear para el orquestador/implementador.

## Problemas y pendientes

**Bug 1 (T007) — la etapa del flujo no se muestra nunca en encargos.** `src/client/stores/agency.store.js`, `onFlowEvent`: `if (typeof payload.projectId === 'number')`. Los eventos `flow.*` de `runEncargo` y `requestChange` llevan `payload.projectId` como **string** (`project.id` es BIGINT y `pg` lo devuelve como string; solo el antiguo `runFlow` emitía número). Resultado: `flowProjectId` queda `null` y `DepartmentProgress.vue` (`computeStageLabel`: `store.flowProjectId === props.projectId`) no pinta `<p role="status">Etapa actual: …</p>`. Esperado tras encargo + cambio: «Etapa actual: Revisió» (y «Etapa actual: Lliurament» tras el encargo). Observado: el párrafo no existe en el DOM. Reproducir: app con `agency_test`, lanzar encargo en `/ceo-chat`, ir a `/projects`, seleccionar el proyecto, pestaña «Progrés per departament». Evidencia: mensaje del test `getByText('Etapa actual: Revisió')` no encontrado y snapshot `test-results/landing-3d-INT-002-landing-04ceb-ament-i-registra-la-revisió-chromium/error-context.md` (panel completo sin «Etapa actual»; el texto del CEO «El CEO ha assignat el canvi a Creativo (v2).» sí aparece). Mismo patrón en `handleEvent` para `revision.created/updated`: `payload.projectId === revisionsProjectId.value` (string vs número) → la lista de revisiones no se refresca por WebSocket.

**Bug 2 (T007 expone un bug preexistente de `loadTasks`) — tareas duplicadas en el progreso.** `src/client/stores/agency.store.js`, `loadTasks`: `if (tasks.value[i].projectId !== Number(projectId))` compara `task.projectId` (string) con un número → siempre cierto → conserva las tareas del proyecto ya cargadas por `loadProjects` y añade otra vez las de `GET /api/projects/:id/tasks`. `DepartmentProgress.vue` cuenta y muestra el doble: en el test, «100 % - 2 tasques» por departamento con 1 tarea y «100 % - 4 tasques» en Creativo con 2; esperado «- 1 tasques» y «- 2 tasques». Misma reproducción y snapshot que el bug 1. Arreglar en `loadTasks` (comparar como string o número de forma coherente).

**Observación para el revisor (sin test, no es fallo del criterio de T008).** `src/server/modules/orchestration/utils/landing.js`, `writeLanding`: con `version > 1` reescribe `landing/index.html` canónico con `landingValues(prompt, 1)`, donde `prompt` es el texto del cambio, así que la landing canónica pierde el prompt original de la empresa (título, `h1`). No lo aserto porque T006 no lo pide; queda anotado.

**Entorno.** El test `T007-` y los dos bugs bloquean el cierre: reabrir T007 para el implementador y volver a ejecutar T008. En local, `npm run test:e2e` necesita `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'` porque el shell hereda otra `DATABASE_URL`; en CI no está definida y `playwright.config.js` usa `agency_test` por defecto. La plantilla de landing depende de jsDelivr en tiempo de carga. No ejecutado en GitHub Actions.
