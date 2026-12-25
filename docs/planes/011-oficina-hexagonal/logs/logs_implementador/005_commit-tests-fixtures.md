# 005 — Commit de fixtures de T007 y logs del plan

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Agente: implementador (opencode-go/hy4-flash high)
- Fecha: 2026-12-25
- Intento: analista

## Qué se hizo

Se revisó el diff pendiente en `plan/011-oficina-hexagonal`: dos fixtures de tests backend con `type='head'` que colisionaban en paralelo con `agents.test.js`, más los logs del diagnóstico del analista, del intento 3 del tester, del orquestador y de la revisión T008 y el estado actualizado de `plan.md`. Se commitearon por alcance (tests y docs) y se hizo push a `origin/plan/011-oficina-hexagonal`. Se excluyeron `docs/informacion_proyecto/memoria.md` y `docs/planes/006-integracion-final/logs/logs_implementador/001_arranque-local.md` por ser ajenos al plan 011.

## Por qué

El analista y el tester confirmaron con el log de Actions del run `51842616503` que `agents.test.js:55` fallaba por `countByType(agents, 'head')` esperando 6 y recibiendo 7 durante la ejecución paralela. Cambiar el tipo de esos dos fixtures a `'subagent'` elimina la colisión sin debilitar la aserción global ni tocar `src/` ni `vitest.config.js`; el tester verificó backend 17 archivos / 57 tests en verde de forma repetida en Windows y en Linux CI-like, y E2E 9/9 en Linux CI-like.

## Archivos

- modificado: `tests/backend/office-progress.test.js`
- modificado: `tests/backend/office.test.js`
- modificado: `docs/planes/011-oficina-hexagonal/plan.md`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_analista/002_diagnostico-t007-tests-backend.md`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_tester/003_tests-plan-intento-3.md`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_orquestador/017_push-tests-e2e-y-revision-final-intento-2.md`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_orquestador/018_t008-rechazada-escalado-t007-analista.md`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_orquestador/019_t007-correccion-fixtures-encargo-tester.md`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_orquestador/020_verificacion-t007-intento-3-y-encargo-commit.md`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_revisor/002_revision-final-intento-2.md`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_implementador/005_commit-tests-fixtures.md`
- leído: `docs/planes/011-oficina-hexagonal/logs/logs_tester/003_tests-plan-intento-3.md`, `docs/planes/011-oficina-hexagonal/logs/logs_orquestador/020_verificacion-t007-intento-3-y-encargo-commit.md`, `docs/informacion_proyecto/workflow.md`, `.opencode/skills/git-flow-plan/references/ramas-commits.md`

## Resultado

Criterio de aceptación: cumplido — solo los dos tests backend y los cambios pendientes de `docs/planes/011-oficina-hexagonal/` se commitearon y subieron a `plan/011-oficina-hexagonal`; `HEAD == origin/plan/011-oficina-hexagonal`.

## Problemas y pendientes

Queda confirmar el resultado del run de CI de Actions de este push y, con CI en verde, reanudar T008 (reabierta) con el revisor. Riesgo residual anotado por el analista: cualquier fixture futuro de tipo `head` en otro archivo backend podría colisionar de nuevo con `countByType(agents, 'head') === 6`; la defensa opcional en `agents.test.js` no se aplicó por no entrar en el alcance acordado.
