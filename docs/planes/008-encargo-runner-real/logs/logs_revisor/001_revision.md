# 001 — Revisión del plan 008

- Plan: 008-encargo-runner-real
- Tarea: T003
- Agente: revisor (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Veredicto

**APROBADA CON NOTAS**

Rama revisada: `plan/008-encargo-runner-real` (commits `5d52999`, `3a22bc6` más los tres archivos sin commitear del tester indicados en la delegación). No se ha modificado código ni tests; solo se escribe este log.

## Cumplimiento de la spec

1. **`ORCHESTRATION_TIMEOUT_MS`** — `src/server/modules/orchestration/opencode-runner.js:8-25`: defecto 300000 ms, techo 600000 ms, `readTimeout()` se invoca desde `execute()` en cada ejecución ( líneas 44-46 ). Valida entero positivo con `Number.isInteger` y `value > 0`; valores vacíos, no numéricos, fraccionarios o no positivos caen al defecto. Mensajes de error en catalán intactos (`errorMessage`, líneas 34-42). Cumplido.
2. **`POST /api/encargos`** — `src/server/modules/orchestration/orchestration.controller.js:11-20`: con `ORCHESTRATION_RUNNER=opencode` responde 202 con `{ data: { projectId, status: 'running' } }` vía `startEncargo`; con cualquier otro valor (incluido `test` e inyecciones) conserva el 200 síncrono. `orchestration.service.js:453-472`: `startEncargo` valida el prompt, crea el proyecto, lanza `runEncargo` en segundo plano y adjunta `.catch(logBackgroundError)`, que registra el error en la consola del servidor (sin exponerlo al cliente). `flow-landing.test.js:79` sigue forzando `test`, por lo que el 200 existente no se rompe. Cumplido.
3. **Estados coherentes** — `orchestration.service.js:417-450`: cuenta las tareas `bloqueada`, fija `finalStatus = blocked` cuando hay alguna (en vez de `delivered`), actualiza el proyecto con ese estado y emite/devuelve el mismo estado. El `progress` se deriva en `projects.repository.js:7-13` de las tareas `hecha` (`COUNT(*) FILTER (WHERE t.status = 'hecha')`), por lo que refleja solo las hechas. Cumplido (verificado además por `encargo-runner-real.test.js:241-266`: `blocked`, `progress: 83`, 5 `hecha`, 1 `bloqueada`, `flow.blocked` y `flow.deliver` en último lugar con `status: 'blocked'`).
4. **Frontend mínimo** — `agency.store.js:192-221`: rama 202 detectada por `result.projectId && !result.project`, sin leer campos del resultado final; aviso en catalán «Encàrrec acceptat. El CEO està preparant el pla i les tasques.»; camino 200 intacto. `CeoChatView.vue:4,101` importa y muestra `DepartmentProgress` con `:project-id="store.flowProjectId"`; el componente existe y acepta la prop `projectId` (`DepartmentProgress.vue:7-9`). Textos visibles en catalán. Cumplido.
5. **`codigo-biel`, secretos y alcance** — búsqueda de `=>`, `.forEach(`, `.find(`, `...` y ternarios en los seis archivos modificados y en los dos tests nuevos: sin coincidencias. Imports `node:` correctos en tests (`node:crypto`, `node:fs/promises`, `node:path`, `node:timers/promises`, `node:url`, `node:child_process`), funciones declaradas y bucles `for`. Sin claves, tokens ni secretos en el código ni en los tests. Los cambios se limitan a los archivos del plan 008 indicados en la delegación; `runner.js` y `helpers/db.js` no se han tocado. Cumplido.
6. **Tests** — `tests/backend/opencode-runner.test.js` (4 tests) y `tests/backend/encargo-runner-real.test.js` (3 tests) llevan prefijo `T001-` en el título, con razón documentada en el log del tester (cubren los criterios de T001). No se han debilitado ni borrado aserciones de tests existentes según los logs de implementador y tester; `flow-landing.test.js` y `landing-3d.spec.js` quedan intactos. Cumplido.

## Incumplimientos

Ninguno bloqueante.

## Observaciones no bloqueantes

- `src/client/stores/agency.store.js:257-259` — `onFlowEvent`: el mensaje de éxito «Encàrrec lliurat: la landing i l'escena 3D són enllestides.» se aplica a cualquier `flow.deliver`, incluidos los que ahora llegan con `payload.status: 'blocked'`. El estado del proyecto en backend es correcto y el criterio 4 solo pedía el manejo del 202, pero la UI puede mostrar un aviso engañoso en un encàrrec bloqueado. No exige cambiar código para esta revisión; se registra para el orquestador.
- `tests/backend/opencode-runner.test.js` y `tests/backend/encargo-runner-real.test.js` — los títulos usan `T001-` (criterios cubiertos) en lugar de `T002-` (tarea de tests); el tester lo justifica en su log y el orquestador lo aceptó. Se ajusta a la convención `TXXX-`, sin efecto en la aceptación.
- Limitación de verificació: el entorno denegó el permiso de `shell`, de modo que no se pudieron ejecutar `git status`/`git diff`. La revisión se ha hecho leyendo directamente los archivos señalados en la delegación, que son exactamente los cambios comunicados. Tampoco se han ejecutado tests (competencia del tester, véase la restricción de la tarea); se toma como evidencia el log del tester: `npm run test:backend` 10 archivos / 30 tests en verde y `npm run test:e2e` 3/3 con `CI=1` y BD `agency_test`.

## Comprobaciones

- Revisión estática de los seis archivos de código y de los dos tests nuevos: sin infracciones de `codigo-biel`, sin secretos, sin cambios fuera del alcance del plan 008.
- `npm run test:backend`: no ejecutado por el revisor; evidencia del tester 30/30.
- `npm run test:e2e`: no ejecutado por el revisor; evidencia del tester 3/3.
- CI: no consultada (sin acceso a shell/git); no se fusiona `main` en esta revisión.

## Decisión siguiente

Sin bloqueantes que corregir. Queda a criterio del orquestador commitear los archivos del tester y los logs pendientes, y fusionar la rama del plan en `main` cuando la CI esté verde. No se requiere nueva revisión.
