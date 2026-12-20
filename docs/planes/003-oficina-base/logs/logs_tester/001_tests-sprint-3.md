# 001 — Tests del sprint 3 (backend de la oficina i INT-003)

- Plan: 003-oficina-base
- Tarea: T008
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Escribí los dos tests que asigna la tabla de tests de `plan.md` para T008 y los ejecuté completos:

- `tests/backend/office.test.js` (`T003-`): `GET /api/office/state` contra PostgreSQL real (`agency_test`).
- `tests/e2e/office.spec.js` (`INT-003-`): la vista `/office` monta el canvas Phaser, los 6 jefes responden al clic y abren la ficha.

Todo pasa: backend 12 archivos / 43 tests; e2e 4/4 (incluido `INT-003-`).

También levanté backend (puerto 3000) y Vite dev (puerto 5173) en segundo plano y verifiqué la oficina en un navegador real (Chrome vía Browser MCP):
**URL exacta abierta: `http://localhost:5173/office`**.

## Por qué

- Los tests siguen el patrón existente: `startTestServer`/`closeTestServer` y `testPool` de `tests/backend/helpers/db.js`, y `playwright.config.js` (`baseURL http://localhost:3000`, `webServer` con `npm run build && npm run start`, BD `agency_test`).
- En `office.test.js`:
  - El primer test comprueba las 8 salas (despacho del CEO, 6 departamentos desde la tabla `departments`, sala de reuniones), los puestos y los 6 jefes con departamento, sala, posición, sprite y estado comparado con la fila real de `agents`. Bloquea con `SELECT ... FOR SHARE` las filas de agentes mientras compara para que los otros archivos de backend que reinician estados en paralelo no provoquen falsos fallos; el `afterEach` hace `ROLLBACK`.
  - El segundo test inserta un agente de prueba con estado `reviewing`, comprueba que el endpoint lo devuelve con ese estado, lo cambia en PostgreSQL a `blocked` y comprueba que el endpoint refleja el cambio; lo borra en `afterEach`. Así el estado real de la BD queda verificado sin tocar los agentes semilla.
  - El CEO se comprueba solo si el endpoint lo devuelve (hoy lo devuelve: sala `ceo-office`, `department: null`, estado real y puesto). No se exige en la spec.
- En `office.spec.js`: Phaser dibuja en `<canvas>` dentro de `#office-canvas`, sin rol ni nombre accesible; se localiza con CSS y se comprueba `width === 960`. Se registran `pageerror`/`console.error` y se exige que queden vacíos. Para comprobar los 6 jefes de forma conductual se pulsa cada sprite en sus coordenadas de escena de `OfficeLayout.js` (el clic se reintenta con `expect.poll` hasta que aparece `/agent`, sin pausas fijas), se verifica la ficha (`h1 "Fitxa de l'agent"`, `h2` con el nombre y `Departament: <departamento>`) y se vuelve a la oficina con «Torna a l'oficina». El timeout del test se sube a 120 s por los 6 ciclos de carga de texturas.
- Playwright MCP no está expuesto en este entorno (como ya pasó en el plan 002). La verificación en navegador real se hizo con Browser MCP sobre Chrome y la prueba versionada con Chromium de Playwright (`npm run test:e2e`).

## Archivos

- creado: `tests/backend/office.test.js`
- creado: `tests/e2e/office.spec.js`
- creado: `docs/planes/003-oficina-base/logs/logs_tester/001_tests-sprint-3.md`
- leído: `docs/planes/003-oficina-base/specs/008_tests-sprint-3.md`, `docs/planes/003-oficina-base/plan.md`, `AGENTS.md`, `workflow.md`, `docs/informacion_proyecto/convenciones.md`, `stack.md`, `estructura-sprint-3.md`
- leído: `src/server/modules/office/*`, `src/client/views/OfficeView.vue`, `AgentDetailView.vue`, `src/client/Router`, `src/client/stores/office.store.js`, `src/game/*`, `src/server/app.js`, `src/server/index.js`, `playwright.config.js`, `vite.config.js`, `vitest.config.js`, `public/assets/office-manifest.json`
- leído: `tests/backend/helpers/db.js`, `tests/backend/agents.test.js`, `tests/e2e/base.spec.js`, `tests/e2e/landing-3d.spec.js`, log del tester del plan 002
- sin cambios: `src/**`, `plan.md` (la modificación de `plan.md` en `git status` es previa del orquestador, no mía)

## Comandos ejecutados

1. `npx vitest run tests/backend/office.test.js` → `PASS (2) FAIL (0)`.
2. `npm run test:backend` → `Test Files 12 passed (12) · Tests 43 passed (43)` (2.39 s). Incluye los 2 tests nuevos `T003-`.
3. `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'; npx playwright test tests/e2e/office.spec.js --reporter=line` → `PASS (1) FAIL (0)` (19.9 s).
4. `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'; npm run test:e2e` → `4 passed (28.6 s)`:
   - `✓ INT-001-recórre el panell, els agents, els projectes i el xat amb el CEO`
   - `✓ INT-002-la landing generada es obre amb el canvas WebGL i sense errors de consola`
   - `✓ T007-llança l'encàrrec des del xat, mostra el progrés per departament i registra la revisió`
   - `✓ INT-003-la oficina carrega el canvas Phaser amb els 6 caps i obre la fitxa en seleccionar-ne un` (13.3 s)
5. `node --check tests/backend/office.test.js` y `node --check tests/e2e/office.spec.js` → OK.
6. Comprobación de limpieza en `agency_test`: 7 agentes (solo los semilla), todos `available`; sin filas de prueba.

## Verificación en navegador · INT-003 · 2026-12-20

- Rol: tester (Playwright MCP no disponible en este entorno; verificación con Browser MCP sobre Chrome real y con Chromium de Playwright en `npm run test:e2e`)
- URL: **http://localhost:5173/office** (Vite dev server con proxy `/api` y `/ws` al backend `http://localhost:3000`, BD `agency` con los estados reales: CEO `working`, Jefe de Análisis `reviewing`, resto `working`)
- Criterio: la vista oficina carga el canvas Phaser con los 6 jefes y al seleccionar uno se abre la ficha
- Pasos:
  1. Abrir `http://localhost:5173/office` en Chrome (Browser MCP); título `Oficina — Agència`.
  2. Comprobar el canvas: `#office-canvas canvas`, 960×640 internos, rectángulo visible ~980×653, `h1` «Oficina».
  3. Hacer clic real (mousedown/mouseup) en el sprite de «Jefe de Análisis» (coordenadas de escena 165, 356 sobre el canvas).
  4. Comprobar navegación a `http://localhost:5173/agent` y ficha (`h2` «Jefe de Análisis»); volver a `http://localhost:5173/office`.
  5. Recorrer el canvas (scroll) y capturar pantalla: 6 jefes en sus puestos (Anàlisi, Creatiu, Desenvolupament, Qualitat, Lliuraments, Disseny 3D); dejé la pestaña en `http://localhost:5173/office` arriba.
- Esperado: canvas Phaser visible con los 6 jefes y ficha al seleccionar.
- Observado: todo lo esperado; el test automático `INT-003-` además selecciona los 6 jefes uno a uno y comprueba nombre y departamento en la ficha, sin errores de consola ni de página.
- Evidencia: capturas del canvas con las 6 salas/jefes, URL `http://localhost:5173/agent` tras la selección y salida `PASS` de los tests.
- Veredicto: **PASA**

## Resultado

Criterio de aceptación: **cumplido**.

- Tabla de tests del plan:
  - `tests/backend/office.test.js` → 2/2 pasan; suite backend 12 archivos / 43 tests en verde.
  - `tests/e2e/office.spec.js` (`INT-003-`) → 1/1 pasa; suite e2e 4/4 en verde.
- Servidores dejados en segundo plano para el usuario:
  - Backend Express: `http://localhost:3000` (escucha en `::`, PID 42984), lanzado con `DATABASE_URL=postgres://agency:agency@localhost:5432/agency`.
  - Vite dev: `http://localhost:5173` (escucha en `::1`, PID 41388), comando `npx vite --port 5173 --strictPort`.
  - Oficina abierta: `http://localhost:5173/office`. Si se cierra el proceso de OpenCode, los procesos en segundo plano pueden terminar; para relanzarlos: `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency'; node src/server/index.js` y `npx vite --port 5173 --strictPort`.
- No hice commit ni push (permisos del rol tester lo prohíben). Rutas a commitear en `plan/003-oficina-base`:
  - `tests/backend/office.test.js`
  - `tests/e2e/office.spec.js`
  - `docs/planes/003-oficina-base/logs/logs_tester/001_tests-sprint-3.md`

## Problemas y pendientes

- En la captura de Chrome se observan barras verticales blancas junto a varios jefes (Creatiu, Desenvolupament, Lliuraments, Disseny 3D), probablemente calles blancas de los spritesheets de T001 que la clave de croma/magenta de `AgentSprite.js` no elimina y entran en el recorte. No afecta al criterio de T008 (los jefes aparecen y son seleccionables y los tests pasan); lo dejo anotado para valoración del revisor/implementador.
- En local, `npm run test:e2e` requiere `DATABASE_URL` de `agency_test` porque el entorno hereda otra `DATABASE_URL` (`iatrading_test`); en CI no está definida y `playwright.config.js` usa `agency_test` por defecto, como en planes anteriores.
- Playwright MCP no está disponible en este entorno; se sustituyó por Browser MCP (Chrome) para el avistamiento real y por Chromium de Playwright para el test versionado.

## Verificación visual del ajuste T005

- Fecha: 2026-12-20. Commit revisado: `37c01ea` (`fix(game): recorta cada frame del jefe dentro de su cuadrado magenta`).
- URL: `http://localhost:5173/office` (Vite dev con HMR; backend `:3000` sigue levantado). Recargado en pestaña nueva y esperado el canvas Phaser 960×640.
- Pasos: abrir/recargar `/office`, esperar la carga de las texturas, capturas del canvas y zoom sobre las 6 salas; clic en el sprite de «Jefe de Análisis» (escena 165, 356).
- Esperado: los 6 jefes visibles y reconocibles, sin barras blancas, y la ficha al seleccionar.
- Observado: **NO OK**. Las barras blancas ya no aparecen, pero los 6 jefes quedan reducidos a una franja vertical de ~3-4 px de ancho por ~18-20 px de alto sobre la silla; los personajes no se reconocen (igual tras recargar y en pestaña nueva, con el módulo nuevo servido por Vite). El clic en (165, 356) sigue abriendo `http://localhost:5173/agent` con `h2` «Jefe de Análisis», pero el área clicable visible queda reducida a esa franja.
- Posible causa a revisar: cálculo de la caja propia por frame en `buildIdleCanvas`/`buildCellCanvas` de `src/game/entities/AgentSprite.js` (commit `37c01ea`), en `cellWidth`/`cellHeight` y `scale = AGENT_SPRITE_HEIGHT / maxHeight`.
- Veredicto: **FALLA visual** (sin barras blancas, pero sprites recortados). No he tocado `src/` ni he ejecutado de nuevo la suite E2E (no se pidió; el puerto 3000 sirve el build previo al fix).

## Verificación visual del ajuste T005 (intento 2)

- Fecha: 2026-12-20. Revisado `src/game/entities/AgentSprite.js` en el árbol de trabajo (intento 2: `clearOpaqueBorderRegion` con flood-fill desde el borde, sin `findLongestRun`).
- URL: `http://localhost:5173/office` (canvas Phaser 960×640, `h1` «Oficina», pestaña nueva).
- Incidencia de entorno: la primera recarga seguía sirviendo de Vite un módulo en caché con `ReferenceError: SQUARE_COVERAGE is not defined` en `buildCellCanvas`; reinicié Vite (nuevo PID 32964 en `:5173`, backend `:3000` intacto) y comprobé que el módulo servido ya contiene `clearOpaqueBorderRegion`.
- Pasos: abrir `/office` tras reiniciar Vite, esperar la carga (3 s), capturas arriba y con scroll; clic en la zona del puesto de «Jefe de Análisis» (escena 165, 356); revisar consola.
- Esperado: 6 jefes completos (~31-37 × 56 px), sin barras blancas, y ficha al seleccionar.
- Observado: **NO OK**. El canvas carga y la consola no muestra errores ni avisos, pero **no aparece ningún jefe** (0 de 6; las 6 sillas quedan vacías). No hay dimensiones que medir porque no se instancia ningún sprite. El clic en (165, 356) no abre nada: la URL sigue en `/office`.
- Causa detectada al replicar el recorte sobre `jefe-analisis.png` (frame 0): tras anular el magenta quedan 38.318 píxeles opacos y `clearOpaqueBorderRegion` los elimina todos (0 restantes) porque el relleno desde el borde alcanza toda la región opaca; entonces `buildCellCanvas` devuelve `null` (`maxX < 0`), `prepareAgentSheet` devuelve `null` sin aviso y `OfficeScene.buildAgentSheets` no registra ninguna textura ni crea sprites.
- Veredicto: **FALLA** (regresión: desaparecen los 6 jefes y la selección). No he tocado `src/` ni tests.

## Verificación visual del ajuste T005 (intento 3)

- Fecha: 2026-12-20. Revisado `src/game/entities/AgentSprite.js` en el árbol de trabajo (intento 3: caja del cuadrado magenta por columnas/filas con >= 40 píxeles de fondo, `SQUARE_MIN_SIZE = 150`, alfa 0 fuera de la caja, sin flood-fill, `console.warn` si falla una hoja). Módulo servido por Vite comprobado (contiene `SQUARE_MIN_BACKGROUND`, sin `clearOpaqueBorderRegion`).
- URL: `http://localhost:5173/office` (pestaña nueva, canvas Phaser 960×640, capturas a 1x y 2x con zoom sobre los 6 puestos).
- Resultado:
  1. **6 jefes completos y reconocibles** sobre su silla: cabeza, cara, ropa, brazos, piernas y objeto propio (pincel en Creativo, portátil en Desarrollo, espejo en Calidad, caja en Entregas, pelo turquesa en Diseño 3D). Sin recortes visibles.
  2. **Sin barras blancas ni franjas**; tampoco se aprecia halo magenta o blanco alrededor de los contornos con el zoom 4x.
  3. **Consola**: sin errores y sin ningún `AgentSprite: no se pudo procesar...`. En Chrome real `console --errors` vacío; en la pasada con Chromium de Playwright solo aparecen warnings del driver WebGL (`GPU stall due to ReadPixels`), ajenos a la aplicación.
  4. **Clic**: pulsados los 6 jefes en el canvas (incluidos Análisis y Creativo, y los otros 4): todos abren `http://localhost:5173/agent` con el `h2` de su nombre correcto.
- Dimensiones observadas (medición por píxeles sobre captura 2x, entorno a cada puesto; el alto visible puede quedar 1-3 px por debajo del marco nominal de 56 px si el filtro de color descarta contornos oscuros):
  - Análisis: 27,9 × 51,8 px; Creativo: 37,1 × 51,8 px; Desarrollo: 25,9 × 50,8 px; Calidad: 31,3 × 51,3 px; Entregas: 27,4 × 51,3 px; Diseño 3D: 31,3 × 53,3 px. Base alineada con la silla (y=384 / 588).
- Observación menor: ligeros desplazamientos horizontales del cuerpo respecto al centro de la silla/escritorio en algunos jefes (Análisis ~+8 px y Desarrollo ~+10 px a la derecha; Creativo ~-6 px a la izquierda; Calidad, Entregas y Diseño 3D casi centrados, ±1 px). No afecta a que se vean completos ni a la selección; queda anotado por si se quiere afinar el centrado.
- Veredicto: **OK** (con la nota menor de centrado). No he tocado `src/` ni tests; log sin commitear.

## Re-ejecución de suites tras el fix T005 (intento 3)

- Fecha: 2026-12-20. Código con el intento 3 de `src/game/entities/AgentSprite.js` (commit `8a0833b`). Para el E2E paré el backend propio en `:3000` y así `playwright.config.js` ejecutó `npm run build && npm run start` con el build nuevo, sin reutilizar el servidor anterior.
- `npm run test:backend` → `Test Files 12 passed (12) · Tests 43 passed (43)` (4.28 s).
- `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'; npm run test:e2e` → `4 passed (29.8 s)`:
  - `✓ INT-001-recórre el panell, els agents, els projectes i el xat amb el CEO`
  - `✓ INT-002-la landing generada es obre amb el canvas WebGL i sense errors de consola`
  - `✓ T007-llança l'encàrrec des del xat, mostra el progrés per departament i registra la revisió`
  - `✓ INT-003-la oficina carrega el canvas Phaser amb els 6 caps i obre la fitxa en seleccionar-ne un` (12.4 s)
- Sin fallos. Tras las suites: backend relanzado en `http://localhost:3000` (PID 35044, BD `agency`) y Vite sigue en `http://localhost:5173` (PID 32964).
- Veredicto: **OK**.
