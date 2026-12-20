# 010 — Fix de T007 en agency.store.js

- Plan: 002-landing-3d
- Tarea: T007
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 2 de 2

## Qué se hizo

Corregidos los dos bugs que dejaban rojo el test `T007-` del tester. En `agency.store.js` se añadió una única ayuda `sameId` que compara identificadores como texto, y se usa en `loadTasks` (evita conservar y volver a añadir las tareas ya cargadas) y en `handleEvent` para `revision.created`/`revision.updated` (refresca las revisiones por WebSocket). `onFlowEvent` normaliza `payload.projectId` a string para que `DepartmentProgress.vue` encuentre la etapa actual. Además se cambió en el componente la raya «—» por un guion «-» en el recuento de tareas, porque el test espera el texto `- 1 tasques` / `- 2 tasques`; la lógica de conteo ya era correcta tras el arreglo de `loadTasks`.

## Por qué

- Las columnas de id son `BIGINT` y `pg` las devuelve como string: `project.id`, `task.projectId` y `payload.projectId` de los eventos `flow.*` son texto, mientras `loadTasks` convertía solo un lado con `Number(...)` y la comparación estricta siempre daba cierto, duplicando tareas.
- `DepartmentProgress.vue` recibe `projectId` desde `project.id` (string), así que normalizar `flowProjectId` a string —y no a número— es lo coherente con el resto del store y hace visible «Etapa actual: Revisió» sin tocar el componente.
- Comparar siempre con `String(...)` centraliza el criterio y evita repetir conversiones dispares en cada handler; los ids no se transforman al guardarlos, solo al contrastarlos.
- El ajuste del guion es texto de la interfaz (sin cambiar aserciones ni archivos de test): el componente mostraba `100 % — 1 tasques` y el test comprueba el substring `- 1 tasques`.

## Archivos

- modificado: src/client/stores/agency.store.js
- modificado: src/client/components/projects/DepartmentProgress.vue
- leído: AGENTS.md, docs/informacion_proyecto/workflow.md, docs/planes/002-landing-3d/logs/logs_tester/001_tests-sprint-2.md, tests/e2e/landing-3d.spec.js (solo lectura), src/client/stores/agency.store.js, src/client/components/projects/DepartmentProgress.vue y migraciones SQL de ids
- creado: docs/planes/002-landing-3d/logs/logs_implementador/010_fix-store-t007.md
- incorporados sin modificar en commit aparte: tests/backend/design.test.js, tests/backend/flow-landing.test.js, tests/e2e/landing-3d.spec.js, tests/e2e/fixtures/model.glb, docs/planes/002-landing-3d/logs/logs_tester/001_tests-sprint-2.md

## Resultado

Criterio de aceptación cumplido: los dos puntos corregidos y `npm run build` en verde (29 módulos, sin errores de SFC). Verificación adicional: `node --check` en `agency.store.js`, escaneo de `codigo-biel` sin coincidencias y `npm run test:e2e` con `DATABASE_URL=postgres://agency:agency@localhost:5432/agency_test` → **3 pasan, 0 fallan**, incluido `T007-llança l'encàrrec des del xat, mostra el progrés per departament i registra la revisió`. No se modificó ningún archivo de `tests/` ni el log del tester.

## Problemas y pendientes

- Sin pendientes de este intento. La observación del tester sobre la landing canónica que pierde el prompt original al versionar (`writeLanding`) queda fuera de T007: no afecta a las aserciones y su cambio requiere revisar T006.
- Los archivos del tester se commitean tal cual, en un commit separado sin cambios del implementador.
- El registro en módulos y memoria se hace al cierre del plan.
