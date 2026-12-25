# 018 — T008 rechazada de nuevo: reapertura de T007 y escalado al analista

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-25
- Intento: 2 de 2

## Qué se hizo

Se recibió el veredicto del revisor para T008 (intento 2): **RECHAZADA** (log `logs_revisor/002_revision-final-intento-2.md`). La CI del commit `f1c1c12` (run `51842616503`) terminó en `failure`: `npm ci` pasó, `npm run test:backend` falló y Playwright/E2E no llegó a ejecutarse. El fallo es `AssertionError: expected 7 to be 6` en `tests/backend/agents.test.js:55` (`countByType(agents, 'head')`). El revisor considera válida la corrección E2E de `cf7335c`, pero señala que `tests/backend/office-progress.test.js` inserta un agente `type='head'` en la BD compartida `agency_test` mientras Vitest ejecuta archivos en paralelo, chocando con `agents.test.js`. No ejecutó tests; el log completo no se descargó (API anónima 403), por lo que conviene confirmarlo con `gh run view 51842616503 --log-failed`.

Se reabrió T007 (`hecha` → `reabierta`) por ser la tarea de tests responsable de la CI roja y se devolvió T008 a `reabierta`. T007 acumula dos intentos con CI roja (fallo E2E anterior y ahora fallo de aislamiento backend), por lo que se escala al analista con los logs de tester y revisor antes del siguiente encargo.

## Por qué

La spec 008 y `merge-ci.md` impiden aprobar o fusionar con CI roja. El criterio de T007 exige los tests en verde, y el fallo se origina en la suite de backend, no en el revisor ni en el código de aplicación.

## Archivos

- leído: docs/planes/011-oficina-hexagonal/logs/logs_revisor/002_revision-final-intento-2.md (resultado devuelto por el revisor)
- modificado: docs/planes/011-oficina-hexagonal/plan.md
- creado: docs/planes/011-oficina-hexagonal/logs/logs_orquestador/018_t008-rechazada-escalado-t007-analista.md
- encargo al analista: diagnóstico de T007 (pendiente)

## Resultado

Criterio de aceptación: no cumplido — motivo: CI en `failure` en `f1c1c12` por choque entre `office-progress.test.js` y `agents.test.js` sobre la BD compartida; T008 no puede aprobarse.

## Problemas y pendientes

Delegar al analista el diagnóstico de T007 con las rutas de logs (`logs_tester/001_tests-plan.md`, `logs_tester/002_tests-plan-intento-2.md`, `logs_revisor/001_revision-final.md`, `logs_revisor/002_revision-final-intento-2.md`) y la spec 007. Su propuesta irá como nota en el siguiente encargo al tester. Si el analista concluye que no hay solución sin cambiar el alcance o la spec, T007 quedará `bloqueada` y se informará al propietario.
