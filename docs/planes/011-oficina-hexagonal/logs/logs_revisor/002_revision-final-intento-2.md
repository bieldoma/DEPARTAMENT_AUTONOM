# 002 — Revisión final del plan 011 (intento 2)

- Plan: 011-oficina-hexagonal
- Tarea: T008
- Agente: revisor (hy4-flash high)
- Fecha: 2026-12-25
- Intento: 2 de 2

## Qué se hizo

Revisé los dos commits nuevos de `plan/011-oficina-hexagonal` (`cf7335c`, `f1c1c12`) frente al estado anterior `2992531` y confirmé con la API de GitHub Actions el resultado definitivo del run `51842616503` del commit `f1c1c12` (ya `completed`, no `in_progress`). Comprobé también que no hay runs posteriores en la rama. No se modificó código ni assets.

## Por qué

El intento 1 rechazó únicamente por la CI roja del E2E (`office-anim.spec.js`, run #115). El intento 2 verifica que esa corrección E2E es correcta y cumple `codigo-biel`, pero la CI del commit final vuelve a fallar, ahora en el paso de backend por una carrera de datos entre tests Vitest en paralelo. Con dos intentos fallidos de T008 por CI roja, se emite el rechazo y se registra la escalada correspondiente según `workflow.md`.

## Archivos

- leído: `docs/planes/011-oficina-hexagonal/specs/008_revision.md`, `plan.md`, `logs/logs_revisor/001_revision-final.md`, `logs/logs_tester/002_tests-plan-intento-2.md`, `logs/logs_implementador/004_commit-tests-e2e.md`, `logs/logs_orquestador/015_t007-reabierta-ci-e2e.md`, `logs/logs_orquestador/016_verificacion-t007-intento-2-y-encargo-commit.md`
- leído: `tests/backend/agents.test.js`, `tests/backend/office-progress.test.js`, `tests/backend/helpers/db.js`, `vitest.config.js`
- leído (diff `2992531...f1c1c12` vía API de GitHub): `tests/e2e/office-anim.spec.js`, `tests/e2e/office.spec.js`, `tests/e2e/mvp.spec.js`, `docs/planes/011-oficina-hexagonal/plan.md`
- consultado: GitHub Actions `GET /actions/runs/51842616503` y `/jobs`, anotaciones del job `160276656710`, lista de runs de la rama
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_revisor/002_revision-final-intento-2.md`

## Resultado

Veredicto: **RECHAZADA**
Referencia revisada: rama `plan/011-oficina-hexagonal`, commit `f1c1c12739e21e8976bf28ad5c0bed98537c7592` (`HEAD == origin/plan/011-oficina-hexagonal`)

CI del commit final:
- Run: `51842616503` (#116), `conclusion: failure`, `status: completed` (2026-12-25T20:21:10Z)
- URL: https://github.com/bieldoma/DEPARTAMENT_AUTONOM/actions/runs/51842616503
- Job `160276656710` (`test`): `npm ci` success, `npm run test:backend` **failure**, Playwright install y `npm run test:e2e` skipped

Bloqueantes:
1. `tests/backend/agents.test.js:55` (`T003-el seed crea el CEO, sis jefes i sis departaments`) · CI run `51842616503`: esperado `countByType(agents, 'head') === 6`; observado `AssertionError: expected 7 to be 6` en `npm run test:backend`. Causa probable: `tests/backend/office-progress.test.js` (`createAgent`, `type='head'`) inserta un jefe de prueba en la misma BD `agency_test` mientras `vitest.config.js` permite paralelismo de archivos (sin `fileParallelism: false`), y el tester ya registró este choque intermitente en `logs_tester/002_tests-plan-intento-2.md:44`. Incumple spec 008 paso 3 (CI en verde), spec 007 ("el resto de la suite sigue en verde") y `merge-ci.md`. Tarea a reabrir: **T007** (spec `007_tests.md`), para aislar los tests de backend que comparten PostgreSQL antes de pedir nueva revisión.

Comprobaciones de los commits nuevos:
- `cf7335c` (`test(e2e): evitar bloqueo del poll al desmontarse el canvas`) y `f1c1c12` (`docs(plan-011): registrar corrección E2E de T007 y cierre de tareas`) tocan solo 3 helpers E2E (`readCanvasBox` en `office-anim.spec.js`, `office.spec.js`, `mvp.spec.js`) y documentación; no hay cambios de código de aplicación ni assets.
- `codigo-biel` en el diff nuevo: ESM, `function` declaradas, sin `=>`, `...`, `.find`, `.forEach`, ternarios ni aleatoriedad; las aserciones y coordenadas se conservan, solo se elimina la auto-espera de `boundingBox()` durante la navegación SPA.
- Evidencia del tester: `office-anim.spec.js --repeat-each=10` → 10/10 en Linux con CPU limitada, y `npm run test:e2e` 9/9 en local; esa evidencia no cubre la carrera de backend que rompió la CI.
- El resto de specs T001–T007 y assets se dieron por conformes en la revisión 001 y no se han modificado en estos dos commits.

Notas no bloqueantes:
- `plan.md` marca T008 como `reabierta` y T007 como `hecha`; con el fallo de backend, T007 debe volver a quedar abierta y T008, al ser su segundo intento fallido, se escala a analista según `workflow.md`.
- Sin acceso a los logs completos del job vía API anónima (403); el mensaje de la aserción se obtuvo de las anotaciones públicas del job.

Criterio de aceptación: **no cumplido** — la CI del commit `f1c1c12` (`conclusion: failure`, run `51842616503`) no está en verde; la spec 008 exige verificar CI en verde para aprobar y fusionar.

## Problemas y pendientes

- Reabrir **T007** (spec `007_tests.md`): serializar o aislar `tests/backend/office-progress.test.js` frente a `tests/backend/agents.test.js` en la BD compartida (p. ej. serialización de archivos en Vitest o limpieza/aislamiento de filas), verificar `npm run test:backend` y `npm run test:e2e` en condiciones de CI, hacer commit y push en `plan/011-oficina-hexagonal` y obtener CI `success`.
- Tras la CI verde, escalar o reasignar T008 (segundo intento fallido → analista según `workflow.md`) y emitir nueva revisión antes del merge a `main` y cierre del plan.
