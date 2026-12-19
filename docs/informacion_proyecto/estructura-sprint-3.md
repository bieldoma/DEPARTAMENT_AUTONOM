# Estructura al acabar el sprint 3

Plan: [003-oficina-base](../planes/003-oficina-base/plan.md). Árbol completo final en [estructura.md](estructura.md).

```
AGENTS.md · workflow.md · package.json · vite.config.js · vitest.config.js · playwright.config.js · .env.example · .gitignore · .github/workflows/ci.yml
.opencode/agents/  refinador bootstrap orquestador implementador tester revisor analista agente-phaser agente-comfy
                   ceo jefe-analisis jefe-creativo jefe-desarrollo jefe-calidad jefe-entregas jefe-diseno-3d ejecutor
                   agente-diseno agente-3d
docs/plan.md  docs/informacion_proyecto/  docs/planes/001…006/
public/assets/     office-manifest.json  sprites/heads/jefe-*.png
templates/landing/ index.html styles.css scene.js
storage/           projects/<id>/landing/ brand/ design/ 3d/
src/shared/        states.js events.js constants.js
src/server/
  index.js  app.js
  config/          env.js database.js
  db/              pool.js migrate.js migrations/001_init.sql 003_revisions.sql
  shared/          errors.js http-error.js async-handler.js validate.js
  realtime/        bus.js ws.js
  modules/
    core/          core.routes.js core.controller.js
    agents/        agent.model.js agents.repository.js agents.service.js agents.controller.js agents.routes.js agents.seed.js utils/agent.mapper.js
    projects/      project.model.js task.model.js projects.repository.js tasks.repository.js projects.service.js projects.controller.js projects.routes.js
    approvals/     approval.model.js approvals.repository.js approvals.service.js approvals.controller.js approvals.routes.js
    messages/      conversation.model.js message.model.js messages.repository.js messages.service.js messages.controller.js messages.routes.js
    orchestration/ flow.js runner.js opencode-runner.js orchestration.service.js orchestration.controller.js orchestration.routes.js utils/
    design/        design.service.js design.controller.js design.routes.js
    design-3d/     design-3d.service.js design-3d.controller.js design-3d.routes.js
    office/        office.repository.js office.service.js office.controller.js office.routes.js
src/client/
  index.html  main.js  App.vue
  router/index.js
  services/        api.js ws.js
  composables/     useWebSocket.js
  stores/          agency.store.js office.store.js
  views/           DashboardView.vue AgentsView.vue ProjectsView.vue CeoChatView.vue OfficeView.vue AgentDetailView.vue
  components/      projects/DepartmentProgress.vue agents/AgentCard.vue agents/AgentDetailPanel.vue
  utils/           labels.ca.js format.js
src/game/
  main.js config.js
  scenes/          BootScene.js OfficeScene.js
  entities/        AgentSprite.js
  systems/         Bridge.js OfficeLayout.js
  utils/           assets.js
tests/backend/     helpers/db.js agents.test.js projects.test.js approvals.test.js messages.test.js orchestration.test.js realtime.test.js
                   design.test.js flow-landing.test.js office.test.js
tests/e2e/         base.spec.js landing-3d.spec.js office.spec.js
```
