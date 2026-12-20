# 017 — Verificación de T008 y encargo de T009

- Plan: 002-landing-3d
- Tarea: T008 y T009
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 2 de 2

## Qué se hizo

- Reencargada T008 (intento 2 de 2) al tester `ses_d6bcac306ffeziyB2ZBu5YXzCA` tras el fix de T007 (`af0bf10`).
- Leído el resumen del tester y su log `docs/planes/002-landing-3d/logs/logs_tester/002_tests-sprint-2-reintento.md`.
- Marcada T008 como `hecha` en `docs/planes/002-landing-3d/plan.md`.
- Leída la spec de T009 (`docs/planes/002-landing-3d/specs/009_revision.md`) y delegada la revisión final al revisor.

## Por qué

- T008 solo se cierra con todos los tests de la tabla en verde; el intento 1 falló por dos bugs de la app en `agency.store.js`.
- Tras T008 en verde, la siguiente tarea del plan es T009 (veredicto del revisor).

## Archivos

- modificado: docs/planes/002-landing-3d/plan.md (T008 `reabierta` → `hecha`)
- creado: docs/planes/002-landing-3d/logs/logs_orquestador/017_verificacion-t008-y-encargo-t009.md
- leído: docs/planes/002-landing-3d/logs/logs_tester/002_tests-sprint-2-reintento.md
- leído: docs/planes/002-landing-3d/specs/009_revision.md

## Resultado

- Criterio de T008 cumplido: `npm run test:backend` 8 archivos / 23 tests en verde; `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'; npm run test:e2e` 3/3 en verde y repetido estable (INT-001, INT-002 canvas WebGL, `T007-llança l'encàrrec des del xat, mostra el progrés per departament i registra la revisió`).
- Tests ejecutados tal como están commiteados (`7dcb191`), sin tocar código ni aserciones; `agency_test` y `storage/projects` limpios.
- T009: delegada al revisor. Criterio: veredicto en `docs/planes/002-landing-3d/logs/logs_revisor/` con cada incumplimiento con ruta y línea; revisa permisos de agentes con MCP (Stitch y Blender) y que no haya secretos en el repo; no modifica código.

## Problemas y pendientes

- Log del tester `002_tests-sprint-2-reintento.md` sin commitear (el tester no puede commitear); el revisor debe integrar los logs pendientes (tester 002, orquestador 001–017, `plan.md`).
- Observación pasada al revisor: `src/server/modules/orchestration/utils/landing.js` `writeLanding` con `version > 1` reescribe `landing/index.html` canónico con el texto del cambio como nombre/título de empresa, perdiendo el prompt original.
- Pendientes heredados: rama por defecto de GitHub en `plan/001-fundacion-agencia` (avisar al propietario); logs del cierre 001 sin commitear (`docs/planes/001-fundacion-agencia/logs/logs_revisor/002_merge.md`, `logs_orquestador/014_merge-bloqueado.md`); auth Stitch del propietario (`npx @_davideast/stitch-mcp init` o `STITCH_API_KEY`); MCP Blender sin escuchar en 9876; plantilla de landing dependiente de la CDN jsDelivr; `npm run test:e2e` en local exige exportar `DATABASE_URL` de `agency_test`.
- Siguiente: veredicto de T009; después el cierre (Estado actual de módulos `design.md`, `design-3d.md`, `orchestration.md`, `projects.md`, `frontend.md`, `memoria.md`, estado `completado` en `plan.md`, log final, fusión de `plan/002-landing-3d` en `main` por el revisor con CI verde) y respuesta al propietario sobre qué se puede hacer y cómo probar la app.
