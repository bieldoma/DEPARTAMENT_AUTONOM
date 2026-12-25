# 019 — Diagnóstico de T007 y nuevo encargo al tester

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-25
- Intento: analista

## Qué se hizo

El analista confirmó la causa del fallo de `npm run test:backend` en CI: `agents.test.js:55` exige exactamente 6 agentes `type='head'` en la BD compartida `agency_test`, pero `office-progress.test.js:74` y `office.test.js:194` insertan fixtures `type='head'` en paralelo con ventanas de vida que pueden solaparse con la petición de `agents.test`. Encaja con `expected 7 to be 6` (6 de semilla + 1 fixture). La spec 007 no necesita cambios con la opción A.

Propuesta aceptada (solo `tests/`, sin tocar código de aplicación):
1. `tests/backend/office-progress.test.js`, `createAgent`, línea 74: cambiar `'head'` por `'subagent'`.
2. `tests/backend/office.test.js`, línea 194: cambiar `'head'` por `'subagent'`.
3. Verificar tras el cambio y revisar `messages.test.js:29` y `deliverables.test.js:62`, que también leen `/api/agents`.
No se aplica la opción de `fileParallelism: false` en `vitest.config.js` porque la spec limita los cambios a `tests/` y no es necesaria con la corrección de fixtures.

Se marcó T007 `en curso` y se delegó al tester el nuevo intento con la propuesta del analista como nota. T008 sigue `reabierta` a la espera de CI verde.

## Por qué

Eliminar los fixtures `type='head'` de la BD compartida elimina la colisión con la aserción global de `agents.test.js` sin debilitar ninguna comprobación ni modificar el código de la aplicación.

## Archivos

- leído: docs/planes/011-oficina-hexagonal/logs/logs_analista/002_diagnostico-t007-tests-backend.md (resultado devuelto por el analista)
- modificado: docs/planes/011-oficina-hexagonal/plan.md
- creado: docs/planes/011-oficina-hexagonal/logs/logs_orquestador/019_t007-correccion-fixtures-encargo-tester.md
- encargo al tester: tests/backend/office-progress.test.js, tests/backend/office.test.js (pendiente)

## Resultado

Criterio de aceptación: no cumplido todavía — motivo: T007 aún debe aplicar la corrección en los fixtures y demostrar la suite backend estable antes de que T008 pueda revisarse.

## Problemas y pendientes

Tester: aplicar los cambios de la propuesta del analista, verificar con repeticiones y documentar en `logs_tester/003_tests-plan-intento-3.md` (Intento: analista). Después el implementador deberá commitear y pushear solo las rutas del test y los logs; confirmar CI verde; reanudar T008 con el revisor.
