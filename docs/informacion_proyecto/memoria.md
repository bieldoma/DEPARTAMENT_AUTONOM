# Memoria del proyecto

- Estado: sprint 1 completado (plan 001-fundacion-agencia)
- Fecha: 2026-12-20

## Repo

- Git local, rama `main`; remoto `origin` → https://github.com/bieldoma/DEPARTAMENT_AUTONOM
- Preparado: `.gitignore` y `.github/workflows/ci.yml` (CI: Vitest + PostgreSQL y Playwright; scripts npm en el sprint 1)
- Commits en la rama del plan; el merge a `main` lo hace el revisor con la CI en verde
- Flujo: rama por plan `plan/NNN-nombre`, merge a `main` del revisor

## Documentación base

- Aprobada por el propietario el 2026-12-19.
- `AGENTS.md`, `docs/plan.md`, `docs/informacion_proyecto/` (`proyecto`, `arquitectura`, `stack`, `convenciones`, `agentes`, `workflow`, `memoria`) y 15 módulos en `docs/informacion_proyecto/modulos/`

## Planes de cambio

- [001-fundacion-agencia](planes/001-fundacion-agencia/plan.md) — sprint 1 — **completado** (rama `plan/001-fundacion-agencia`)
- Resto, pendientes de aprobación:
- [002-landing-3d](planes/002-landing-3d/plan.md) — sprint 2
- [003-oficina-base](planes/003-oficina-base/plan.md) — sprint 3
- [004-reuniones-control](planes/004-reuniones-control/plan.md) — sprint 4
- [005-recursos-animaciones](planes/005-recursos-animaciones/plan.md) — sprint 5
- [006-integracion-final](planes/006-integracion-final/plan.md) — sprint 6

## Historial de planes

<!-- Una línea por plan cerrado. -->
- 2026-12-20 — [001-fundacion-agencia](planes/001-fundacion-agencia/plan.md) (sprint 1): base Express + PostgreSQL + WebSocket, agentes declarados (CEO, 6 jefes, ejecutor) y seed, módulos projects, approvals, messages y orchestration (flujo con runner inyectable), frontend Vue 3 + Pinia (dashboard, agentes, proyectos, chat CEO) y tests (15 Vitest + INT-001 Playwright).
