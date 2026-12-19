# Estructura por sprint

Qué parte del árbol de [estructura.md](estructura.md) crea cada plan. Rutas relativas a la raíz.

## Sprint 1 — 001-fundacion-agencia

- Raíz: `package.json`, `vite.config.js`, `vitest.config.js`, `playwright.config.js`, `.env.example`
- `src/shared/`: `states.js`, `events.js`, `constants.js`
- `src/server/`: `index.js`, `app.js`, `config/env.js`, `config/database.js`, `db/pool.js`, `db/migrate.js`, `db/migrations/001_init.sql`, `shared/errors.js`, `http-error.js`, `async-handler.js`, `validate.js`, `realtime/bus.js`, `realtime/ws.js`
- `src/server/modules/`: `core/`, `agents/`, `projects/`, `approvals/`, `messages/`, `orchestration/` (`flow.js`, `runner.js`, service, controller, routes)
- `src/client/`: `index.html`, `main.js`, `App.vue`, `router/index.js`, `services/api.js`, `services/ws.js`, `composables/useWebSocket.js`, `stores/agency.store.js`, `views/DashboardView.vue`, `views/AgentsView.vue`, `views/ProjectsView.vue`, `views/CeoChatView.vue`, `utils/labels.ca.js`, `utils/format.js`
- `.opencode/agents/`: `ceo.md`, `jefe-analisis.md`, `jefe-creativo.md`, `jefe-desarrollo.md`, `jefe-calidad.md`, `jefe-entregas.md`, `jefe-diseno-3d.md`, `ejecutor.md`
- `tests/backend/`: `helpers/db.js`, `agents.test.js`, `projects.test.js`, `approvals.test.js`, `messages.test.js`, `orchestration.test.js`, `realtime.test.js`; `tests/e2e/base.spec.js`

## Sprint 2 — 002-landing-3d

- `src/server/modules/design/`, `src/server/modules/design-3d/`, `src/server/modules/orchestration/opencode-runner.js`, `src/server/db/migrations/003_revisions.sql`
- `.opencode/agents/agente-diseno.md`, `agente-3d.md`; MCP `stitch` en `opencode.jsonc` global
- `templates/landing/index.html`, `styles.css`, `scene.js`
- `src/client/views/CeoChatView.vue`, `ProjectsView.vue`, `components/projects/DepartmentProgress.vue`
- `tests/backend/design.test.js`, `flow-landing.test.js`; `tests/e2e/landing-3d.spec.js`

## Sprint 3 — 003-oficina-base

- `public/assets/office-manifest.json`, `public/assets/sprites/heads/jefe-*.png`
- `src/server/modules/office/`
- `src/game/`: `main.js`, `config.js`, `scenes/BootScene.js`, `scenes/OfficeScene.js`, `entities/AgentSprite.js`, `systems/Bridge.js`, `systems/OfficeLayout.js`, `utils/assets.js`
- `src/client/`: `views/OfficeView.vue`, `views/AgentDetailView.vue`, `stores/office.store.js`, `App.vue` (alternancia)
- `tests/backend/office.test.js`; `tests/e2e/office.spec.js`

## Sprint 4 — 004-reuniones-control

- `src/server/modules/meetings/`, `clients/`, `deliverables/`, `notifications/`, `src/server/db/migrations/002_meetings_clients_deliverables.sql`
- `src/client/views/`: `MeetingsView.vue`, `MeetingDetailView.vue`, `ApprovalsView.vue`, `ClientsView.vue`, `DeliverablesView.vue`, `NotificationsView.vue`, `ActivityView.vue`
- `src/client/components/meetings/MeetingChat.vue`, `components/approvals/ApprovalCard.vue`
- `src/game/scenes/OfficeScene.js`, `systems/OfficeLayout.js` (sala de reuniones)
- `tests/backend/meetings.test.js`, `clients.test.js`, `deliverables.test.js`; `tests/e2e/gestion.spec.js`

## Sprint 5 — 005-recursos-animaciones

- `public/assets/tilesets/`, `furniture/`, `scenes/`, `sprites/heads/anim-*.png`, `office-manifest.json`
- `src/game/entities/AgentSprite.js`, `systems/AnimationMap.js`, `scenes/OfficeScene.js`
- `src/server/modules/office/office.service.js` (subagentes activos)
- `tests/backend/office-subagents.test.js`; `tests/e2e/office-anim.spec.js`

## Sprint 6 — 006-integracion-final

- `src/client/views/SettingsView.vue`, `DashboardView.vue`, `App.vue` (menú completo)
- `package.json` (scripts finales), `src/server/app.js` (servir `dist/`)
- `tests/e2e/mvp.spec.js`
