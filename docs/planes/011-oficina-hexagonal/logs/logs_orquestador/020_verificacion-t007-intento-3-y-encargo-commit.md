# 020 — Verificación de T007 (corrección de fixtures) y encargo de commit

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-25
- Intento: analista

## Qué se hizo

Se leyó y verificó el log `logs_tester/003_tests-plan-intento-3.md` (Intento: analista). El tester confirmó la causa con `gh run view 51842616503 --log-failed`: 1 failed / 56 passed en `tests/backend/agents.test.js:55` (`expected 7 to be 6`), por colisión de fixtures `type='head'` de `office-progress.test.js` y `office.test.js` con la aserción global de `agents.test.js` en ejecución paralela. Aplicó la propuesta del analista: en `tests/backend/office-progress.test.js` (`createAgent`, línea 74) y `tests/backend/office.test.js` (línea 194) cambió el tipo del agente de prueba de `'head'` a `'subagent'`; revisó `messages.test.js:29` y `deliverables.test.js:62` (buscan por nombre, sin cambios). No tocó `src/` ni `vitest.config.js`. Verificación: `node --check` OK; Windows backend × 5 → 17 archivos / 57 tests pasados, y archivos implicados × 10 OK; Linux CI-like (contenedor Playwright, PostgreSQL 17 limpio, `--cpus 2`) backend × 5 → 17/57 pasados y E2E completo → 9 pasados (1.2m, tras un timeout aislado en `base.spec.js` que pasó al repetir). Se marcó T007 `hecha` en `plan.md`.

## Por qué

La corrección elimina la colisión sin debilitar la aserción global ni modificar código de aplicación, y la suite queda estable en los entornos probados. Falta integrar el cambio en la rama y confirmar CI verde antes de reanudar T008.

## Archivos

- leído: docs/planes/011-oficina-hexagonal/logs/logs_tester/003_tests-plan-intento-3.md
- modificado: docs/planes/011-oficina-hexagonal/plan.md
- creado: docs/planes/011-oficina-hexagonal/logs/logs_orquestador/020_verificacion-t007-intento-3-y-encargo-commit.md
- encargo a implementador (pendiente): tests/backend/office-progress.test.js, tests/backend/office.test.js y docs del plan 011

## Resultado

Criterio de aceptación: cumplido — motivo: los fixtures que colisionaban pasan a `'subagent'`, y la suite backend y E2E quedan en verde de forma repetida en Windows y en entorno Linux CI-like.

## Problemas y pendientes

Los dos tests modificados y los logs del plan están sin commitear. Se delega al implementador su commit y push en `plan/011-oficina-hexagonal`, sin tocar `memoria.md` ni `docs/planes/006-integracion-final/logs/logs_implementador/001_arranque-local.md`. Tras CI verde se reanuda T008 (reabierta) con el revisor. Riesgo residual: cualquier fixture futuro `type='head'` en otro archivo backend podría volver a colisionar con `agents.test.js`; no se aplicó la defensa opcional fuera de la nota aceptada.
