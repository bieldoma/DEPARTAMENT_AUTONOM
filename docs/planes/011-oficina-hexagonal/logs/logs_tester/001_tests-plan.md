# 001 — Tests del plan 011

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-22
- Intento: 1 de 2

## Qué se hizo

- Creado `tests/backend/office-progress.test.js`: crea un agente de prueba y un proyecto, y verifica en `GET /api/office/state` que `progress` es 0 sin tareas, 50 con 2 tareas y 1 `hecha`, y 100 con las 2 `hecha`; comprueba además que todos los `agents` y `subagents` del estado llevan un entero 0-100. Limpia tareas, proyecto y agente en `afterEach`.
- Creado `tests/e2e/office-mapa.spec.js` (INT-007): valida el contrato del mapa (8 salas, reunión en el centro 640×480, CEO encima, 6 departamentos, 8 sillas, CEO sin silla), el texto de etiqueta con `getStatusLabel`, que el canvas ocupa toda la ventana sin scroll, que el manifiesto es v4 con 8 salas y se cargan las 8 imágenes con 200 sin assets rotos, que el estado incluye `progress` en todos los agentes/subagentes y que un subagente `working` con 1 de 2 tareas `hecha` llega con `progress: 50` y etiqueta `Treballant 50%`. Adjunta captura de la escena.
- Ajustados los E2E de oficina al mundo 1280×960 y a la cámara de pantalla completa: `office.spec.js` (posición de los 6 jefes y mapeo mundo→pantalla), `office-anim.spec.js` (posición del subagente, manifiesto v4, 8 salas + 5 sprites CEO + 48 hojas) y `mvp.spec.js` (posición del jefe, canvas a ventana y apertura de `/meetings` por URL porque el canvas a pantalla completa tapa la cabecera).
- Corregido un localizador ambiguo preexistente en `landing-3d.spec.js`: el progreso por departamento también muestra el título de la tarea del cambio; el mensaje del xat se acota además por el remitente `Propietari`.
- Ejecutadas la suite backend completa, los E2E de oficina y la suite E2E completa; todo en verde.

## Por qué

- `progress` se prueba contra PostgreSQL real sin mocks y con limpieza garantizada, como pide la spec y la skill `vitest`.
- Los tests de oficina calculan el clic con la misma transformación que `OfficeScene.applyCameraFit` (`zoom = min(w/1280, h/960)` y mundo centrado) en vez de usar píxeles fijos del antiguo 960×640; así siguen siendo válidos en cualquier ventana.
- En `office-mapa.spec.js` la etiqueta se valida por dos vías: la función pura `getStatusLabel` y una captura revisada visualmente con un subagente que muestra `Treballant 50%` (Phaser dibuja las etiquetas en el canvas, no en el DOM).
- `mvp.spec.js` abre `/meetings` con `page.goto` porque el canvas `position: fixed; inset: 0` exige pantalla completa y tapa la cabecera; el resto del flujo de reunión no cambia.
- El fallo intermitente de `landing-3d.spec.js` era un choque de `strict mode` entre el mensaje del chat y la tarjeta de departamento con el mismo texto; acotar por `Propietari` mantiene la aserción y la hace determinista.
- Entorno local: el contenedor `agency-pg` estaba parado y `DATABASE_URL` del shell apuntaba a otra base (`iatrading_test`); se arrancó el contenedor, se forzó `DATABASE_URL=postgres://agency:agency@localhost:5432/agency_test` en los E2E y se reaplicó la migración `002_meetings_clients_deliverables.sql` (su registro existía sin las tablas `documents`, `deliverables` y `notifications`).

## Archivos

- creado: `tests/backend/office-progress.test.js`
- creado: `tests/e2e/office-mapa.spec.js`
- modificado: `tests/e2e/office.spec.js`
- modificado: `tests/e2e/office-anim.spec.js`
- modificado: `tests/e2e/mvp.spec.js`
- modificado: `tests/e2e/landing-3d.spec.js`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_tester/001_tests-plan.md`

## Resultado

Criterio de aceptación: cumplido — los tests nuevos y los existentes de oficina pasan, y la suite backend y la E2E completa quedan en verde.

### Comandos ejecutados

- `node --check` en los 6 archivos de test tocados → OK.
- `npm run test:backend` → `Test Files 17 passed (17)`, `Tests 57 passed (57)` (incluye `office-progress.test.js`).
- `npx playwright test tests/e2e/office-mapa.spec.js tests/e2e/office.spec.js tests/e2e/office-anim.spec.js --reporter=line` (con `DATABASE_URL` de `agency_test`) → `PASS (3) FAIL (0)`.
- `npm run test:e2e` (con `DATABASE_URL=postgres://agency:agency@localhost:5432/agency_test`) → `9 passed (1.1m)`:
  - `base.spec.js` INT-001, `gestion.spec.js` INT-004 (2), `landing-3d.spec.js` INT-002 y T007, `mvp.spec.js` INT-006, `office-anim.spec.js` INT-005, `office-mapa.spec.js` INT-007, `office.spec.js` INT-003.

### Verificación MCP · INT-007 · 2026-12-22

- Rol: tester
- URL: http://localhost:3000/office (Chromium de Playwright a 1280×720 y 1600×1200; el MCP de Playwright no estaba configurado en la sesión, se usó Playwright directo)
- Criterio: la oficina carga las 8 salas isométricas con la reunión en el centro, canvas a toda la ventana sin scroll, sin errores de consola, estado con `progress` y etiqueta en catalán con porcentaje al trabajar
- Pasos: 1) insertar un subagente `working` en Análisis con 2 tareas (1 `hecha`, 1 `todo`); 2) abrir `/office`; 3) esperar a que el canvas y los assets carguen; 4) revisar la captura de la escena
- Esperado: 8 salas en hexágono con la mesa redonda en el centro, despacho del CEO arriba, etiquetas de sala en catalán, etiqueta del subagente `Treballant 50%` y resto `Disponible`; canvas 1280×720 en (0,0), `scrollWidth` 1280 y `scrollHeight` 720; sin `console.error` ni `pageerror`
- Observado: `Anàlisi`, `Creatiu`, `Desenvolupament`, `Qualitat`, `Lliuraments` y `Disseny 3D` alrededor de `Sala de reunions` (mesa redonda tipo barbacoa con 8 sillas), `Despatx del CEO` arriba con el CEO en silla de ruedas delante de la mesa; etiquetas `Disponible` en los jefes/CEO y `Treballant 50%` en el subagente de Análisis; canvas `width=1280 height=720`, rect `x=0 y=0 w=1280 h=720`, `scrollWidth=1280`, `scrollHeight=720`; consola sin errores
- Evidencia: capturas revisadas `office-debug.png` y `office-mapa-label.png` en `%TEMP%\opencode\`; el test `INT-007` adjunta además su propia captura
- Veredicto: PASA

## Problemas y pendientes

- Observación de producto (no corregida aqui): con el canvas a pantalla completa, la cabecera de navegación de `App.vue` queda tapada en `/office` y sus enlaces no son clicables con ratón; `mvp.spec.js` abre `/meetings` por URL directa. Si el propietario quiere poder salir de la oficina con la cabecera visible, es un cambio de `src/client`, fuera del alcance del tester.
- Se dejaron intactos los cambios de T003–T006 en `src/` y no se ha hecho commit ni push.
