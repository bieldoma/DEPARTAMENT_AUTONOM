# Memoria del proyecto

- Estado: plan 011-oficina-hexagonal completado (sprint 6 completado, plan 006-integracion-final)
- Fecha: 2026-12-25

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
- [002-landing-3d](planes/002-landing-3d/plan.md) — sprint 2 — **completado** (rama `plan/002-landing-3d`)
- [007-opendesign](planes/007-opendesign/plan.md) — ajuste del sprint 2 — **completado** (rama `plan/007-opendesign`)
- [008-encargo-runner-real](planes/008-encargo-runner-real/plan.md) — ajuste del sprint 2 — **completado** (rama `plan/008-encargo-runner-real`)
- [009-ci-e2e-y-runner](planes/009-ci-e2e-y-runner/plan.md) — ajuste del sprint 2 — **completado** (rama `plan/009-ci-e2e-y-runner`)
- [010-landing-estudio](planes/010-landing-estudio/plan.md) — ajuste del sprint 2 — **completado** (rama `plan/010-landing-estudio`)
- [003-oficina-base](planes/003-oficina-base/plan.md) — sprint 3 — **completado** (rama `plan/003-oficina-base`)
- [004-reuniones-control](planes/004-reuniones-control/plan.md) — sprint 4 — **completado** (rama `plan/004-reuniones-control`)
- [005-recursos-animaciones](planes/005-recursos-animaciones/plan.md) — sprint 5 — **completado** (rama `plan/005-recursos-animaciones`)
- [006-integracion-final](planes/006-integracion-final/plan.md) — sprint 6 — **completado** (rama `plan/006-integracion-final`)
- [011-oficina-hexagonal](planes/011-oficina-hexagonal/plan.md) — mejora de la oficina pedida por el propietario — **completado** (rama `plan/011-oficina-hexagonal`)

## Historial de planes

<!-- Una línea por plan cerrado. -->
- 2026-12-20 — [001-fundacion-agencia](planes/001-fundacion-agencia/plan.md) (sprint 1): base Express + PostgreSQL + WebSocket, agentes declarados (CEO, 6 jefes, ejecutor) y seed, módulos projects, approvals, messages y orchestration (flujo con runner inyectable), frontend Vue 3 + Pinia (dashboard, agentes, proyectos, chat CEO) y tests (15 Vitest + INT-001 Playwright).
- 2026-12-20 — [002-landing-3d](planes/002-landing-3d/plan.md) (sprint 2): runner real de OpenCode, MCP Stitch y Blender con agentes `agente-diseno` y `agente-3d`, módulos design y design-3d, plantilla de landing con Three.js, flujo `POST /api/encargos` con `FLOW_TEMPLATE`, revisiones por prompt al CEO (migración `003_revisions.sql`) y progreso por departamento en la interfaz; tests (23 Vitest + 3 E2E Playwright).
- 2026-12-20 — [007-opendesign](planes/007-opendesign/plan.md) (ajuste del sprint 2): sustitución del MCP Google Stitch por OpenDesign (`od`, `od mcp install opencode`) en la configuración global de OpenCode, en `agente-diseno` y en la skill `opendesign`; documentación viva actualizada. MCP `open-design` operativo (shim `od.cmd` en `C:\Users\bield\.local\bin` y daemon en `127.0.0.1:7456`) y lanzador `scripts/opencode-opendesign.cmd` / `.ps1` que arranca el daemon antes de abrir OpenCode.
- 2026-12-20 — [008-encargo-runner-real](planes/008-encargo-runner-real/plan.md) (ajuste del sprint 2): timeout del runner real configurable (`ORCHESTRATION_TIMEOUT_MS`, 300 s por defecto), `POST /api/encargos` con 202 no bloqueante cuando el runner es `opencode`, proyecto `blocked` si quedan tareas bloqueadas; tests de backend (30 Vitest + 3 E2E).
- 2026-12-20 — [009-ci-e2e-y-runner](planes/009-ci-e2e-y-runner/plan.md) (ajuste del sprint 2): E2E en serie (`workers: 1`) para estabilizar la CI y runner `opencode` reescrito con `spawn` + `stdin.end()` (deja de colgarse esperando EOF); tests de backend (38 Vitest + 3 E2E).
- 2026-12-20 — [010-landing-estudio](planes/010-landing-estudio/plan.md) (ajuste del sprint 2): prompts por etapa con departamento y ruta `storage/projects/<id>/`, `deliver` conserva la landing escrita por los agentes (plantilla solo como respaldo), fusión de mensajes por `id` en el store; tests (41 Vitest + 3 E2E).
- 2026-12-20 — [003-oficina-base](planes/003-oficina-base/plan.md) (sprint 3): oficina virtual 2D pixel-art con Phaser 3 en `src/game/` (8 zonas, 7 puestos, 6 jefes en reposo con selección por clic), spritesheets de los jefes y manifiesto en `public/assets/`, módulo backend `office` con `GET /api/office/state` y estados reales por WS, vistas `OfficeView.vue` y `AgentDetailView.vue` con alternancia oficina ↔ gestión, y tests (43 Vitest + 4 E2E, incluido `INT-003`); revisión T009 aprobada con notas.
- 2026-12-21 — [004-reuniones-control](planes/004-reuniones-control/plan.md) (sprint 4): módulos `meetings`, `clients`, `deliverables` y `notifications` con migración `002_meetings_clients_deliverables.sql`; reuniones con conversación, decisiones, conclusiones y tareas resultantes; participantes `in_meeting` en la sala de la oficina; interfaces de autorizaciones, clientes/servicios, entregables/documentación, notificaciones e historial; tests (53 Vitest + 2 E2E `INT-004`); revisión T009 aprobada con notas.
- 2026-12-21 — [005-recursos-animaciones](planes/005-recursos-animaciones/plan.md) (sprint 5): 67 assets con ComfyUI local (6 tilesets, 13 elementos `-p005`, 48 spritesheets de animación de los 6 jefes) y manifiesto v3; Phaser con tilemap 30×20 de 32 px, `AnimationMap.js` y animaciones disparadas por estados reales; subagentes dinámicos en la oficina desde `subagents` de `/api/office/state` con recarga del cliente en `task.updated`/`agent.updated`; tests `office-subagents.test.js` (3) e `INT-005`; revisión T007 aprobada con observaciones.
- 2026-12-21 — [006-integracion-final](planes/006-integracion-final/plan.md) (sprint 6): dashboard con todos los contadores y vista `SettingsView.vue` (`/settings`) con versión, repo, estado de los MCP y ruta lógica de PostgreSQL; build de producción y `npm start` sirviendo la app completa verificados; E2E `tests/e2e/mvp.spec.js` (`INT-006`, recorrido completo del MVP); tests backend 56/56 y E2E 8/8; revisión T004 aprobada con observaciones.
- 2026-12-25 — [011-oficina-hexagonal](planes/011-oficina-hexagonal/plan.md) (mejora de la oficina): mapa hexagonal isométrico con 8 salas PNG y sala de reuniones central, CEO en silla de ruedas con sprites propios, poses fijas por dirección y caminar en 4 direcciones, etiquetas de estado en catalán con `progress` 0-100 desde `GET /api/office/state`, canvas a pantalla completa con cámara ajustada, manifiesto v4 y tests `office-progress.test.js` + `INT-007`; CI verde y revisión T008 aprobada (intento 3).
