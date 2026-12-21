# 001 — Revisión final del plan 005

- Plan: 005-recursos-animaciones
- Tarea: T007
- Agente: revisor (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Revisé el diff de la rama `plan/005-recursos-animaciones` contra `main` (API de GitHub: 9 commits, 98 archivos, head `db36d5fa1012310d420743eade11ec7c27a2c74b`) frente al plan, las specs T001–T007 y los logs del implementador, agente-comfy, agente-phaser, tester y orquestador. Comprobé los cuatro focos pedidos: animaciones disparadas por estados reales, Phaser confinado en `src/game/`, existencia de todos los assets referenciados en el manifiesto y cumplimiento de `codigo-biel` en los 11 archivos de código y tests tocados. Verifiqué además la cobertura de los tests y el estado real de la CI del commit revisado.

## Por qué

Me ceñí a los criterios de aceptación de las specs y a `convenciones.md`, no a preferencias de estilo. Para los focos de la spec usé evidencia directa del código y del árbol de archivos, no solo los resúmenes de los logs: búsqueda de aleatoriedad en `src/game/`, búsqueda de patrones prohibidos en el código tocado, enumeración de las rutas del manifiesto y consulta de los check runs de GitHub. No ejecuté tests ni comandos git de escritura: el primero es competencia del tester y los segundo está prohibido al revisor.

## Archivos

- leído: `AGENTS.md`, `docs/informacion_proyecto/convenciones.md`, `docs/informacion_proyecto/workflow.md`
- leído: `docs/planes/005-recursos-animaciones/plan.md`, `specs/001_assets-escenario.md` … `specs/007_revision.md`
- leído: `logs/logs_implementador/001_assets-manifiesto.md`, `002_subagentes-backend.md`, `003_subagentes-cliente.md`, `logs/logs_tester/001_tests-sprint-5.md`, `logs/logs_agente-phaser/001_phaser-animaciones.md`, `002_subagentes-oficina.md`, `logs/logs_orquestador/009_t006-verificada.md`
- leído: `src/client/stores/office.store.js`, `src/client/views/OfficeView.vue`, `src/server/modules/office/office.repository.js`, `src/server/modules/office/office.service.js`, `src/game/systems/AnimationMap.js`, `src/game/systems/Bridge.js`, `src/game/systems/OfficeLayout.js`, `src/game/entities/AgentSprite.js`, `src/game/scenes/OfficeScene.js`, `tests/backend/office-subagents.test.js`, `tests/e2e/office-anim.spec.js`
- leído: `public/assets/office-manifest.json`, `package.json`; enumerados `public/assets/tilesets/`, `public/assets/furniture/`, `public/assets/sprites/heads/anim-*.png` y `public/assets/sprites/agents/*/`
- consultado: API `compare/main...plan/005-recursos-animaciones`, `commits/db36d5f/check-runs` y `branches/plan/005-recursos-animaciones`
- creado: `docs/planes/005-recursos-animaciones/logs/logs_revisor/001_revision.md`

## Resultado

Criterio de aceptación de T007: cumplido. Veredicto: **aprobado con observaciones** (sin bloqueantes).

- Animaciones por estados reales: `src/game/systems/AnimationMap.js:21-34` define la tabla estado → animación y `:47-56` la resuelve; `src/game/scenes/OfficeScene.js:273-342` reacciona solo a `office:state`/`office:event` y `:612-630` aplica la animación del estado. No hay `Math.random` ni ninguna fuente aleatoria en `src/game/`. T004 cumple.
- Phaser confinado: solo `src/game/main.js:1`, `src/game/scenes/BootScene.js:1` y `src/game/scenes/OfficeScene.js:1` importan `phaser`. El cliente (`src/client/views/OfficeView.vue:5-11`) usa la API de `src/game/main.js`, sin importar Phaser. Convenciones cumplidas.
- Assets referenciados: las 91 rutas de `public/assets/office-manifest.json` existen — 6 tilesets (`:45-52`), 13 muebles `-p005` (`:53-67`), 48 hojas `anim-*` (`:76-137`) y 24 sprites fijos de reposo (`:7-44`). JSON válido, `version: 3`, 6 jefes × 8 animaciones. T003 cumple.
- `codigo-biel`: ESM y `"type": "module"` (`package.json:5`); imports `node:crypto` en `tests/e2e/office-anim.spec.js:1`; bucles `for`, funciones declaradas y cero coincidencias de `=>`, `.forEach(`, `.find(`, `...` o ternarios en los 11 archivos tocados. Cumple.
- Subagentes: `src/server/modules/office/office.repository.js:14-23` y `office.service.js:57-72` publican `subagents`; `src/client/stores/office.store.js:59-61,73` los preserva y `OfficeView.vue:24-47` recarga el estado al asignar/cerrar tareas; `OfficeScene.js:311-341` crea y retira sprites. T005 cumple.
- Tests: `tests/backend/office-subagents.test.js:85,119,141` (prefijo `T006-`) cubren alta, baja, varias tareas y sin tareas; `tests/e2e/office-anim.spec.js:126` (`INT-005`) cubre manifiesto, 6 tilesets, 48 hojas y alta/baja del sprite con base de datos real, sin mocks de la lógica. T006 cumple.
- Evidencia externa: log del tester (`logs_tester/001:40-44`) registra backend 56/56, E2E 7/7 y `INT-005` en Chromium real. CI del head `db36d5f`: check run `test` **completed / success** (`2026-12-21T12:18:05Z`, `actions/runs/50798564136/job/156766529867`). Rama publicada con head igual al commit revisado.

Observaciones no bloqueantes (ruta y línea):

1. `tests/e2e/office-anim.spec.js:126` y `logs/logs_tester/001_tests-sprint-5.md:24`: la spec T006 pedía Playwright MCP, que no estaba disponible en la sesión; el tester usó la API de Playwright desde un script temporal y dejó el test `INT-005` versionado, que pasa. Desviación de herramienta documentada, no del criterio de aceptación.
2. `src/game/systems/AnimationMap.js:5,9-18` y `:21-34`: `correr` está registrada como animación pero ningún estado la dispara (anotado en `logs_agente-phaser/001:22`). La spec exige las 8 hojas y el mapeo de estados reales, no que cada animación tenga un estado asignado.
3. `public/assets/scenes/.gitkeep:1`: la carpeta prevista en `plan.md:26` queda vacía porque T001 no generó escenas nuevas; las escenas del plan 003 siguen en `public/assets/escenas/`. No incumple ningún criterio.
4. `src/game/entities/AgentSprite.js:286-380`: el recorte de paneles es heurístico y las hojas conservan limitaciones visuales documentadas en `logs_implementador/001:42-43` y `logs_agente-phaser/001:44-45`; el chroma-key y la caja común mitigan el efecto. Fuera del alcance de corrección de este plan.
5. `src/game/systems/Bridge.js` y `src/game/systems/OfficeLayout.js`: modificados sin figurar en la lista «Modificar» de `plan.md:32`, pero son soporte necesario de T004/T005 dentro de `src/game/` y están justificados en `logs_agente-phaser/002:13-15`. Sin cambio de interfaz pública ajeno a la spec.

## Problemas y pendientes

- No hay incumplimientos ni bloqueantes que devolver al implementador; no procede segunda revisión de T007.
- Cierre del plan (fuera de T007): actualizar «Estado actual» de `docs/informacion_proyecto/modulos/office.md`, `media.md` y `docs/informacion_proyecto/memoria.md`, escribir el log final, marcar plan `completado` y fusionar la rama en `main` con la CI verde; todo ello según `workflow.md:28` y `merge-ci.md`.
- No pude consultar `git status` local (sin shell en este rol); la API confirma que el head remoto de la rama es `db36d5f` y que el diff contra `main` contiene solo archivos del plan 005, sin `.env`, secretos ni artefactos fuera de lugar.
