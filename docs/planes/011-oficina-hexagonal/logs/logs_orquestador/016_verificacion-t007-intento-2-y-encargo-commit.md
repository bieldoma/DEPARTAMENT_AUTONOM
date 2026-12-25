# 016 — Verificación de T007 (intento 2) y encargo de commit

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-25
- Intento: 2 de 2

## Qué se hizo

Se leyó el log `logs_tester/002_tests-plan-intento-2.md` y se verificó el intento 2 de T007. El tester diagnosticó que el fallo E2E de CI era una carrera en el helper `selectSubagentSprite` de `tests/e2e/office-anim.spec.js` (esperaba `/agent` y recibía `/office`), no un fallo de `src/game`. Corrigió `office-anim.spec.js`, `office.spec.js` y `mvp.spec.js` usando `readCanvasBox(page)` con `page.evaluate`. Verificó en Linux CI-like (`--cpus 2`, `CI=true`): `office-anim --repeat-each=10` → 10 pasados y `npm run test:e2e` → 9 pasados; en Windows: backend 57/57 y E2E 9/9; `node --check` OK. No hizo commit ni push. Se marcó T007 `hecha` en `plan.md` y se preparó el encargo de commit/push al implementador.

## Por qué

T007 cumple su criterio (tests del plan y existentes en verde en ambos entornos). Antes de repetir T008 hay que integrar los tres tests corregidos y los logs en la rama `plan/011-oficina-hexagonal` y esperar CI verde.

## Archivos

- leído: docs/planes/011-oficina-hexagonal/logs/logs_tester/002_tests-plan-intento-2.md
- modificado: docs/planes/011-oficina-hexagonal/plan.md
- creado: docs/planes/011-oficina-hexagonal/logs/logs_orquestador/016_verificacion-t007-intento-2-y-encargo-commit.md
- encargo a implementador (pendiente): tests/e2e/office-anim.spec.js, tests/e2e/office.spec.js, tests/e2e/mvp.spec.js y docs del plan 011

## Resultado

Criterio de aceptación: cumplido — motivo: el log del tester documenta el diagnóstico y la corrección de la carrera E2E solo en `tests/`, con backend 57/57, E2E 9/9 en Windows y 10 repeticiones + E2E 9/9 en entorno Linux CI-like.

## Problemas y pendientes

Los tres tests corregidos y los logs del plan están sin commitear. Se delega al implementador su commit y push en `plan/011-oficina-hexagonal` (sin tocar `memoria.md` ni `docs/planes/006-integracion-final/logs/logs_implementador/001_arranque-local.md`). Tras CI verde se reanuda T008 con el revisor.
