# 014 — Verificación de T007 y encargo de T008

- Plan: 002-landing-3d
- Tarea: T007 y T008
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Verificación de T007 con el log del implementador (`logs_implementador/009_ui-progreso-depto.md`, Intento 1 de 2). Criterio de aceptación cumplido:

- `DepartmentProgress.vue` muestra por departamento estado, tarea en curso, último resultado y progreso, con la etapa del flujo en tiempo real desde los eventos `flow.*` por WebSocket.
- `CeoChatView.vue` permite lanzar `POST /api/encargos` con `{ prompt }` y pedir un cambio por proyecto concreto.
- `ProjectsView.vue` añade pestañas de tareas, progreso por departamento y revisiones (`GET /api/projects/:id/revisions`).
- Store y API ampliados (`createEncargo`, `loadRevisions`, `sendMessage(body, projectId)`); etiquetas en catalán.
- Verificado por el implementador: `node --check`, `npm run build` en verde (29 módulos) y sin patrones prohibidos por `codigo-biel`.

Commits en `plan/002-landing-3d` pusheados: `7d70cba` (feat) y `c7de179` (log). No tocó backend ni tests.

T007 marcada `hecha` en `plan.md` (línea 62).

T008 delegada al subagent `tester` con la spec `docs/planes/002-landing-3d/specs/008_tests-sprint-2.md`: cubrir `tests/backend/design.test.js` (brandbook y diseño como documentos), `tests/backend/flow-landing.test.js` (flujo completo con runner de prueba), `tests/e2e/landing-3d.spec.js` (INT-002: landing con canvas WebGL sin errores de consola), incluida la cobertura recomendada por T006 (revisiones, departamento, versión, rechazo sin landing). Log esperado en `logs_tester/001_tests-sprint-2.md`.

## Por qué

- T007 cumple el criterio con evidencia del log y los commits de la rama.
- T008 va al tester, que es el único que escribe y ejecuta tests (Vitest y Playwright MCP).
- No se delega T009 hasta verificar que pasan todos los tests del plan.

## Archivos

- leído: docs/planes/002-landing-3d/logs/logs_implementador/009_ui-progreso-depto.md
- leído: docs/planes/002-landing-3d/specs/008_tests-sprint-2.md
- leído: docs/planes/002-landing-3d/plan.md
- modificado: docs/planes/002-landing-3d/plan.md
- creado: docs/planes/002-landing-3d/logs/logs_orquestador/014_verificacion-t007-y-encargo-t008.md

## Resultado

- T007: criterio de aceptación cumplido.
- T008: delegada al tester, pendiente de resultado.

## Problemas y pendientes

- Pendiente de resultado T008 y de delegar T009 (revisor).
- Pendientes heredados: rama por defecto de GitHub en `plan/001-fundacion-agencia`; logs del cierre 001 sin commitear (`logs_revisor/002_merge.md`, `logs_orquestador/014_merge-bloqueado.md`); auth de Stitch del propietario; MCP Blender sin escuchar en 9876; dependencia de CDN jsDelivr en la plantilla.
- Al cierre: actualizar Estado actual de módulos y `memoria.md`, estado `completado` del plan, log final y fusión de `plan/002-landing-3d` en `main` por el revisor con CI verde.
