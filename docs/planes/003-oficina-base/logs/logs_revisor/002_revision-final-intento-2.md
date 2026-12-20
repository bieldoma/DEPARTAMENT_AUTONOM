# 002 — Revisión final del sprint 3 (intento 2)

- Plan: 003-oficina-base
- Tarea: T009
- Agente: revisor (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 2

## Qué se hizo

Re-revisé la corrección del commit `cdcd078` («fix(client): sustituye ternarios de la ficha por v-if/v-else») que cierra los dos bloqueantes de `logs_revisor/001_revision-final.md`. Leí `src/client/views/AgentDetailView.vue` en el working tree y el log del implementador `logs_implementador/005_fix-t007-ternarios.md`. Repetí las búsquedas de `codigo-biel` sobre `src/client` (`=>`, `.forEach(`, `.find(`, `require(`, ternarios y spread). Contrasté con la API pública de GitHub en solo lectura que el commit solo toca tres archivos, que la rama apunta a `cdcd078` y que la CI anterior (`9c06b5b`) terminó en verde mientras la del nuevo head está en curso.

Limitación de entorno (igual que en el intento 1): el shell está denegado (`Permission denied: shell`); no ejecuté `git diff` ni tests. Revisión basada en lectura directa del working tree y en la API de GitHub (`commits/cdcd078`, `branches/plan/003-oficina-base`, `actions/runs`).

## Por qué

`veredicto-log.md` exige, en toda re-revisión, una entrada nueva que cite la anterior e indique qué bloqueantes se resolvieron y cuáles no. Se mantienen el resto de comprobaciones del intento 1 (solo Phaser en `src/game/`, estados reales de BD y `agent.updated`, sin animaciones aleatorias, tests de la tabla del plan presentes, desviaciones de alcance justificadas), porque el commit de corrección no tocó backend, juego ni tests.

## Archivos

- creado: este log
- leído: `docs/planes/003-oficina-base/logs/logs_revisor/001_revision-final.md`, `docs/planes/003-oficina-base/logs/logs_implementador/005_fix-t007-ternarios.md`
- leído: `src/client/views/AgentDetailView.vue`
- buscado: `src/client/` completo (patrones prohibidos de `codigo-biel`)
- consultado (solo lectura): API pública de GitHub — commit `cdcd078`, rama `plan/003-oficina-base`, workflow runs de CI

## Resultado

**Veredicto: APROBADA CON NOTAS.** Sin bloqueantes.

Bloqueantes del intento 1, resueltos:

1. `src/client/views/AgentDetailView.vue:59` (antes): ternario de «Projecte» — resuelto. Ahora las líneas 59-60 son un par `v-if` / `v-else` (`<strong>Projecte:</strong> {{ officeStore.detail.project.name }}` / `<strong>Projecte:</strong> Sense projecte assignat`).
2. `src/client/views/AgentDetailView.vue:63` (antes): ternario de «Tasca en curs» — resuelto. Ahora las líneas 64-65 son un par `v-if` / `v-else` con los mismos textos en catalán.

Comprobaciones de la corrección:

- No queda ningún operador ternario en `src/client` (búsqueda `\?[^.?]`, sin coincidencias). No hay `=>`, `.forEach(`, `.find(`, `require(` ni spread; las únicas `...` siguen siendo los puntos suspensivos de «Carregant...» en `OfficeView.vue:62`, `AgentDetailView.vue:47` y `App.vue:109`.
- Sin regresiones de render: cada `v-else` sigue inmediatamente a su `v-if` y los `<p v-if>` posteriores (líneas 61 y 66) inician una cadena nueva; el texto visible y los datos de `officeStore.detail` son los mismos. Los selectores de `INT-003` (`h1` «Fitxa de l'agent», `h2` con el nombre, «Departament: …» y el botó «Torna a l'oficina») no se tocaron.
- Alcance del commit: solo `src/client/views/AgentDetailView.vue`, `logs_implementador/005` y `logs_revisor/001`. No hay cambios nuevos en backend, `src/game/`, tests ni configuración. El implementador registra `npm run build` correcto (44 módulos), con el aviso ya conocido de chunk >500 kB por Phaser.

Notas no bloqueantes (no exigen nueva revisión):

- CI: la rama apunta a `cdcd078`; el run `50687643215` de ese head está `in_progress` al consultarse. El run anterior (`9c06b5b`, `50687276679`) terminó en `success`. **No fusionar hasta que la CI del head `cdcd078` esté en verde**, según `git-flow-plan/merge-ci.md`.
- La corrección no se verificó de nuevo en navegador (`logs_implementador/005:33`); es un cambio de sintaxis de plantilla y el build pasa. El tester puede repetir el avistamiento si lo considera necesario.
- Sigue sin incorporarse en `tests/e2e/office.spec.js` la aserción de tamaño mínimo del sprite propuesta por `logs_analista/001:88`; riesgo de regresión visual no cubierto por CI (nota del intento 1, no exigida por la spec 008).
- Limitaciones ya aceptadas del encargo (sprites sin alfa y reposo casi estático, desplazamientos horizontales de hasta ~10 px, `/api/activity` a 50 eventos, bundle ~1,3 MB mayor por Phaser).

No ejecuté tests: competencia del tester y shell denegado. Evidencia disponible: CI verde en `9c06b5b`, build local correcto tras la corrección y suites `npm run test:backend` (43) y `npm run test:e2e` (4/4) documentadas en `logs_tester/001`.

## Problemas y pendientes

- Único pendiente para cerrar el plan: esperar a que la CI del head `cdcd078` pase en verde antes de fusionar `plan/003-oficina-base` en `main`. El revisor no ha fusionado en esta revisión.
- Opcional para un plan posterior: añadir a `INT-003` la comprobación de tamaño mínimo del sprite.
- El revisor no modificó código, tests ni configuración; solo escribió este log.
