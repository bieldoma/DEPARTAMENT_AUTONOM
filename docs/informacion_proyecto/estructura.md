# Estructura del repositorio

Árbol completo del MVP final. Lo que crea cada sprint está en [estructura-sprints.md](estructura-sprints.md).

Convención de un módulo backend: `routes` (endpoints) → `controller` (req/res) → `service` (lógica + eventos) → `repository` (SQL) → `model` (campos, estados, validación); `utils/` = helpers del módulo.

## Raíz

```
AGENTS.md · workflow.md
package.json · vite.config.js · vitest.config.js · playwright.config.js
.env.example · .gitignore
.github/workflows/ci.yml
.opencode/agents/
docs/
public/assets/
templates/landing/
storage/projects/<id>/
src/shared/
src/server/
src/client/
src/game/
tests/
```

## Agentes OpenCode — `.opencode/agents/`

- Flujo de desarrollo: `refinador.md`, `bootstrap.md`, `orquestador.md`, `implementador.md`, `tester.md`, `revisor.md`, `analista.md`, `agente-phaser.md`, `agente-comfy.md`.
- Agencia (los lanza el backend): `ceo.md`, `jefe-analisis.md`, `jefe-creativo.md`, `jefe-desarrollo.md`, `jefe-calidad.md`, `jefe-entregas.md`, `jefe-diseno-3d.md`, `ejecutor.md`, `agente-diseno.md` (OpenDesign), `agente-3d.md` (Blender).

## Compartido — `src/shared/`

- `states.js` — estados de agente, tarea, plan y proyecto.
- `events.js` — nombres de eventos WebSocket.
- `constants.js` — departamentos y tipos de autorización.

## Backend — `src/server/`

```
index.js · app.js
config/env.js · config/database.js
db/pool.js · db/migrate.js
db/migrations/001_init.sql · 002_meetings_clients_deliverables.sql · 003_revisions.sql
shared/errors.js · http-error.js · async-handler.js · validate.js
realtime/bus.js · ws.js
modules/
  core/            core.routes.js · core.controller.js
  agents/          agent.model.js · agents.repository.js · agents.service.js · agents.controller.js · agents.routes.js · agents.seed.js · utils/agent.mapper.js
  projects/        project.model.js · task.model.js · projects.repository.js · tasks.repository.js · projects.service.js · projects.controller.js · projects.routes.js
  approvals/       approval.model.js · approvals.repository.js · approvals.service.js · approvals.controller.js · approvals.routes.js
  messages/        conversation.model.js · message.model.js · messages.repository.js · messages.service.js · messages.controller.js · messages.routes.js
  orchestration/   flow.js · runner.js · opencode-runner.js · orchestration.service.js · orchestration.controller.js · orchestration.routes.js · utils/
  office/          office.repository.js · office.service.js · office.controller.js · office.routes.js
  meetings/        meeting.model.js · meetings.repository.js · meetings.service.js · meetings.controller.js · meetings.routes.js
  clients/         client.model.js · clients.repository.js · clients.service.js · clients.controller.js · clients.routes.js
  deliverables/    document.model.js · deliverable.model.js · deliverables.repository.js · deliverables.service.js · deliverables.controller.js · deliverables.routes.js
  notifications/   notification.model.js · notifications.repository.js · notifications.service.js · notifications.controller.js · notifications.routes.js
  design/          design.service.js · design.controller.js · design.routes.js
  design-3d/       design-3d.service.js · design-3d.controller.js · design-3d.routes.js
```

## Frontend — `src/client/`

```
index.html · main.js · App.vue
router/index.js
services/api.js · services/ws.js
composables/useWebSocket.js
stores/agency.store.js · projects.store.js · agents.store.js · meetings.store.js · office.store.js · notifications.store.js
views/DashboardView.vue · OfficeView.vue · CeoChatView.vue
views/ProjectsView.vue · ProjectDetailView.vue · ClientsView.vue · DepartmentsView.vue
views/AgentsView.vue · AgentDetailView.vue · TasksView.vue
views/MeetingsView.vue · MeetingDetailView.vue · ActivityView.vue · NotificationsView.vue
views/DeliverablesView.vue · ApprovalsView.vue · SettingsView.vue
components/layout/AppHeader.vue · AppSidebar.vue
components/agents/AgentCard.vue · AgentDetailPanel.vue
components/projects/ProjectCard.vue · TaskList.vue · ProgressBar.vue · DepartmentProgress.vue
components/meetings/MeetingChat.vue
components/approvals/ApprovalCard.vue
components/common/Modal.vue · Button.vue · EmptyState.vue
utils/format.js · labels.ca.js
```

## Oficina — `src/game/`

```
main.js · config.js
scenes/BootScene.js · OfficeScene.js
entities/AgentSprite.js
systems/Bridge.js · OfficeLayout.js · AnimationMap.js
utils/assets.js
```

## Tests — `tests/`

```
backend/helpers/db.js
backend/agents.test.js · projects.test.js · approvals.test.js · messages.test.js · orchestration.test.js · realtime.test.js
backend/office.test.js · design.test.js · flow-landing.test.js · meetings.test.js · clients.test.js · deliverables.test.js · office-subagents.test.js
e2e/base.spec.js · landing-3d.spec.js · office.spec.js · gestion.spec.js · office-anim.spec.js · mvp.spec.js
```

## Assets y plantillas

```
public/assets/office-manifest.json
public/assets/sprites/heads/jefe-*.png · anim-*.png
public/assets/tilesets/ · furniture/ · scenes/
templates/landing/index.html · styles.css · scene.js
storage/projects/<id>/landing/ · brand/ · design/ · 3d/   (generado, fuera de git)
```

## Documentación — `docs/`

```
plan.md
informacion_proyecto/proyecto.md · arquitectura.md · estructura.md · estructura-sprints.md · stack.md
informacion_proyecto/convenciones.md · agentes.md · workflow.md · memoria.md
informacion_proyecto/modulos/*.md (15)
planes/001-fundacion-agencia … 006-integracion-final/{plan.md, specs/, logs/}
```
