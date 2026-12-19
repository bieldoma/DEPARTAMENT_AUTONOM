# Estructura por sprint

Índice. El árbol final completo está en [estructura.md](estructura.md). El árbol resultante al acabar cada sprint:

| Sprint | Plan | Estructura al acabar |
| --- | --- | --- |
| 1 | [001-fundacion-agencia](../planes/001-fundacion-agencia/plan.md) | [estructura-sprint-1.md](estructura-sprint-1.md) |
| 2 | [002-landing-3d](../planes/002-landing-3d/plan.md) | [estructura-sprint-2.md](estructura-sprint-2.md) |
| 3 | [003-oficina-base](../planes/003-oficina-base/plan.md) | [estructura-sprint-3.md](estructura-sprint-3.md) |
| 4 | [004-reuniones-control](../planes/004-reuniones-control/plan.md) | [estructura-sprint-4.md](estructura-sprint-4.md) |
| 5 | [005-recursos-animaciones](../planes/005-recursos-animaciones/plan.md) | [estructura-sprint-5.md](estructura-sprint-5.md) |
| 6 | [006-integracion-final](../planes/006-integracion-final/plan.md) | [estructura-sprint-6.md](estructura-sprint-6.md) |

## Qué añade cada sprint

- **Sprint 1** — base: `src/shared/`, backend (config, db, shared, realtime, modules `core`, `agents`, `projects`, `approvals`, `messages`, `orchestration`), frontend base (router, services, composables, `agency.store.js`, 4 vistas, utils), 8 agentes de la agencia en `.opencode/agents/`, tests de backend y `base.spec.js`.
- **Sprint 2** — `modules/design`, `modules/design-3d`, `orchestration/opencode-runner.js`, migración `003_revisions.sql`, agentes `agente-diseno` y `agente-3d`, `templates/landing/`, `DepartmentProgress.vue`, tests `design`, `flow-landing`, `landing-3d.spec.js`.
- **Sprint 3** — `modules/office`, `src/game/` (main, config, BootScene, OfficeScene, AgentSprite, Bridge, OfficeLayout, assets), `public/assets/` (manifiesto y sprites de reposo de los jefes), `OfficeView.vue`, `AgentDetailView.vue`, `office.store.js`, `AgentCard.vue`, `AgentDetailPanel.vue`, `office.test.js`, `office.spec.js`.
- **Sprint 4** — `modules/meetings`, `modules/clients`, `modules/deliverables`, `modules/notifications`, migración `002`, 10 vistas de gestión (detalle de proyecto, departamentos, tareas, clientes, reuniones, autorizaciones, notificaciones, actividad, entregables), componentes layout/common/projects/meetings/approvals, sala de reuniones en `OfficeScene.js`/`OfficeLayout.js`, tests y `gestion.spec.js`.
- **Sprint 5** — assets de escenario (tilesets, mobiliario, escenas), animaciones `anim-*.png`, `AnimationMap.js`, `AgentSprite.js`, subagentes activos en `office.service.js`, `office-subagents.test.js`, `office-anim.spec.js`.
- **Sprint 6** — `SettingsView.vue`, `DashboardView.vue` completo, `App.vue` con menú completo, scripts de build/start y `app.js` sirviendo `dist/`, `mvp.spec.js`.
