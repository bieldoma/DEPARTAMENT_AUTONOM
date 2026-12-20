# 001 — Revisión final del sprint 3

- Plan: 003-oficina-base
- Tarea: T009
- Agente: revisor (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Revisé el sprint 3 contra las specs T001–T008, `AGENTS.md`, `convenciones.md`, `plan.md` y los logs de implementador, phaser, tester, comfy, analista y orquestador. Leí directamente los archivos del working tree de la rama `plan/003-oficina-base` (backend `office`, los 8 archivos de `src/game/`, la vista oficina y la ficha, store, router, WS y API del cliente, tests y configuración). Comprobé reglas `codigo-biel` con búsquedas de `=>`, `.forEach(`, `.find(`, spread, `require(` y ternarios; verifiqué que Phaser aparece solo en `src/game/`, que no hay `Math.random`, `update()` ni tweens en la escena, y que los estados leen de PostgreSQL y se publican por `agent.updated`. Contrasté el alcance real con la API pública de GitHub: 11 commits, 48 archivos, head `9c06b5b`.

Limitación de entorno: el shell está denegado (`Permission denied: shell`), así que no pude ejecutar `git status`, `git diff` ni tests. El diff de rama se consultó en modo solo lectura contra `https://api.github.com/repos/bieldoma/DEPARTAMENT_AUTONOM/compare/main...plan/003-oficina-base`.

## Por qué

La spec 009 pide verificar que solo `src/game/` contiene código Phaser, que los estados vienen de datos reales y que no hay animaciones aleatorias, y emitir un veredicto con cada incumplimiento indicando ruta y línea. Se aplicaron las reglas de `revision-codigo` (checklist y veredicto), `codigo-biel` y seguridad Node/Express.

Se aceptan como notas, por estar justificadas en los logs y no ampliar la funcionalidad: el montaje de `/api/office` en `src/server/app.js:83` en lugar de `index.js` (en `index.js` quedaría tras el 404; `logs_implementador/001`), la ruta `/office` y los cambios en `router/index.js`, `useWebSocket.js` y `api.js` (el proyecto no usa vue-router y se mantiene un solo WS; `logs_implementador/003` y `004`), `phaser` en `package.json:16` y `publicDir` en `vite.config.js:6` (prerrequisitos de T004/T006), y la no creación de `AgentCard.vue`/`AgentDetailPanel.vue` (`logs_implementador/004`).

## Archivos

- creado: este log
- leído (specs y reglas): `docs/planes/003-oficina-base/specs/001`–`009`, `plan.md`, `AGENTS.md`, `docs/informacion_proyecto/convenciones.md`, `docs/informacion_proyecto/workflow.md`, referencias de `revision-codigo`, `codigo-biel`, `seguridad-node-express` y `git-flow-plan`
- leído (logs): `logs_implementador/001`–`004`, `logs_phaser/001`–`005`, `logs_tester/001`, `logs_comfy/001`, `logs_analista/001`, `logs_orquestador/002`
- leído (backend): `src/server/modules/office/office.{repository,service,controller,routes}.js`, `src/server/app.js`, `src/server/shared/async-handler.js`, `src/server/modules/agents/agents.service.js`
- leído (juego): `src/game/main.js`, `config.js`, `scenes/BootScene.js`, `scenes/OfficeScene.js`, `entities/AgentSprite.js`, `systems/Bridge.js`, `systems/OfficeLayout.js`, `utils/assets.js`
- leído (cliente y config): `src/client/views/OfficeView.vue`, `AgentDetailView.vue`, `AgentsView.vue`, `App.vue`, `stores/office.store.js`, `router/index.js`, `composables/useWebSocket.js`, `services/api.js`, `package.json`, `vite.config.js`, `public/assets/office-manifest.json`
- leído (tests): `tests/backend/office.test.js`, `tests/e2e/office.spec.js`

## Resultado

**Veredicto: RECHAZADA.** Criterio de aceptación de la spec 009 (veredicto escrito con cada incumplimiento indicando ruta y línea): cumplido en forma, pero con dos bloqueantes.

Bloqueantes:

1. `src/client/views/AgentDetailView.vue:59` — plantilla de la ficha: `{{ officeStore.detail.project ? officeStore.detail.project.name : 'Sense projecte assignat' }}`. Esperado: condicional con `v-if`/`v-else` o un `computed` con `if/else`, sin operador ternario. Observado: ternario real en plantilla Vue. Incumple `codigo-biel` (checklist-revision.md §2, bucles-funciones.md «Sin operadores ternarios», prohibiciones-ejemplos.md fila `{{ cond ? 'sí' : 'no' }}`) y `convenciones.md:21`.
2. `src/client/views/AgentDetailView.vue:63` — plantilla de la ficha: `{{ officeStore.detail.currentTask ? officeStore.detail.currentTask.title : 'Sense tasca en curs' }}`. Esperado y observado idénticos al punto anterior: ternario en plantilla prohibido. Mismo criterio.

Comprobaciones favorables (sin bloqueantes):

- `src/game/` es el único sitio con `import Phaser`/`Phaser.` (grep en `src/`); `OfficeView.vue:5-11` solo importa el contrato de `src/game/main.js`.
- `office.service.js:49` toma `status` de la fila real de PostgreSQL; `agents.service.js:52` emite `agent.updated`; `Bridge.js:47-59` aplica solo ese evento a los datos recibidos. No hay `Math.random`, `update()`, tweens ni animaciones de movimiento en `src/game/`; solo `idle` a 4 fps (`AgentSprite.js:311-325`).
- Sin `=>`, `.forEach(`, `.find(`, spread ni `require(` en el código tocado; los tres `...` encontrados en `src/client` son texto «Carregant...» (`OfficeView.vue:62`, `AgentDetailView.vue:47`, `App.vue:109`), no spread. El comentario `shortcut:` de `AgentSprite.js:14` sigue el formato exigido.
- Seguridad: el endpoint es de solo lectura y no recibe entradas; SQL con valores constantes o parametrizados; sin secretos en los 48 archivos del diff; errores derivados a un middleware central (`async-handler.js`).
- Tests de la tabla del plan presentes: `tests/backend/office.test.js` (2 tests `T003-`) y `tests/e2e/office.spec.js` (`INT-003-`), con prefijos correctos y sin mocks de la lógica bajo prueba.

Notas no bloqueantes (no exigen nueva revisión):

- `tests/e2e/office.spec.js:56-87` comprueba clic y texto de la ficha, pero no tamaño mínimo del sprite. `logs_analista/001:88` propuso añadir una aserción de ancho/alto para que un sprite en franja o ausente no pase; no se incorporó. La verificación visual manual del tester (`logs_tester/001:113-125`, intento 3) da `OK`, pero la protección no queda en CI.
- CI: el check-run `test` del head `9c06b5b` estaba `in_progress` al consultarse; no se puede afirmar verde. Afecta al merge posterior, no a este veredicto.
- `docs/planes/010-landing-estudio/logs/logs_revisor/003_merge-main.md` figura en el diff del plan 003 (commit `05e04b2`); queda justificado en `logs_orquestador/002:11,38` como log pendiente del plan 010.
- Limitaciones ya aceptadas por encargo: sprites sin alfa y frames casi idénticos (reposo casi estático), desplazamientos horizontales de hasta ~10 px, `/api/activity` limitado a 50 eventos y bundle ~1,3 MB mayor por Phaser.
- `OfficeView.vue:64`: el canvas no expone nombre accesible ni selección por teclado dentro de la oficina; la ficha sí se alcanza por teclado desde `AgentsView.vue:31`. No incumple la spec 009.

No ejecuté tests: es competencia del tester y el shell está denegado. Evidencia registrada por el tester: `npm run test:backend` 12 archivos / 43 tests en verde y `npm run test:e2e` 4/4, con re-ejecución tras el fix de T005 anotada en el commit `9c06b5b`; verificación real en `http://localhost:5173/office` con resultado `OK`.

## Problemas y pendientes

- Devolver al implementador los dos bloqueantes de `src/client/views/AgentDetailView.vue:59` y `:63`: sustituir los ternarios de la plantilla por `v-if`/`v-else` o `computed` con `if/else`, sin cambiar los textos en catalán ni los datos mostrados, y pedir nueva revisión (intento 2).
- Antes de fusionar, confirmar que la CI del head de la rama está en verde (checklist de merge de `git-flow-plan`), ya que en esta revisión estaba en curso.
- Para un plan posterior: valorar la aserción de tamaño del sprite en `INT-003` propuesta por el analista, para que una regresión visual no pase solo con clics y texto.
- El revisor no modificó código, tests ni configuración; solo escribió este log.
