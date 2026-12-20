# Plan 001 — Fundación de la agencia (sprint 1)

- estado: en curso
- sprint: 1

## Alcance

- Base del proyecto: Node.js + Express, PostgreSQL desde el sprint 1, WebSocket y frontend Vue 3 + Pinia.
- Agentes declarados: CEO, 6 jefes de departamento y un perfil `ejecutor` en `.opencode/agents/`, más el seed de departamentos y agentes en la base de datos.
- Módulos: core, realtime, agents, projects, approvals, messages y orchestration (flujo declarado con runner inyectable).
- Flujo "prompt de empresa → landing page con 3D": se declara, no se ejecuta (va en el plan 002).
- Autorizaciones: modelo y API; la interfaz de aprobar/rechazar llega en el plan 004.
- La oficina virtual no se monta (plan 003).
- Tests: Vitest (backend) y Playwright (interfaz). El sprint prueba backend y frontend.

## Planes anteriores afectados

Ninguno (primer plan).

## Estructura al acabar el sprint

Ver [estructura-sprint-1.md](../../informacion_proyecto/estructura-sprint-1.md).

## Archivos

Árbol exacto en `docs/informacion_proyecto/estructura.md`; detalle del sprint en `estructura-sprints.md`.

Crear:
- Raíz: `package.json`, `vite.config.js`, `vitest.config.js`, `playwright.config.js`, `.env.example`
- `src/shared/`: `states.js`, `events.js`, `constants.js`
- `src/server/`: `index.js`, `app.js`, `config/env.js`, `config/database.js`, `db/pool.js`, `db/migrate.js`, `db/migrations/001_init.sql`, `shared/errors.js`, `http-error.js`, `async-handler.js`, `validate.js`, `realtime/bus.js`, `realtime/ws.js`
- `src/server/modules/core/`: `core.routes.js`, `core.controller.js`
- `src/server/modules/agents/`: `agent.model.js`, `agents.repository.js`, `agents.service.js`, `agents.controller.js`, `agents.routes.js`, `agents.seed.js`, `utils/agent.mapper.js`
- `src/server/modules/projects/`: `project.model.js`, `task.model.js`, `projects.repository.js`, `tasks.repository.js`, `projects.service.js`, `projects.controller.js`, `projects.routes.js`
- `src/server/modules/approvals/`: `approval.model.js`, `approvals.repository.js`, `approvals.service.js`, `approvals.controller.js`, `approvals.routes.js`
- `src/server/modules/messages/`: `conversation.model.js`, `message.model.js`, `messages.repository.js`, `messages.service.js`, `messages.controller.js`, `messages.routes.js`
- `src/server/modules/orchestration/`: `flow.js`, `runner.js`, `orchestration.service.js`, `orchestration.controller.js`, `orchestration.routes.js`, `utils/`
- `src/client/`: `index.html`, `main.js`, `App.vue`, `router/index.js`, `services/api.js`, `services/ws.js`, `composables/useWebSocket.js`, `stores/agency.store.js`, `views/DashboardView.vue`, `views/AgentsView.vue`, `views/ProjectsView.vue`, `views/CeoChatView.vue`, `utils/labels.ca.js`, `utils/format.js`
- `.opencode/agents/`: `ceo.md`, `jefe-analisis.md`, `jefe-creativo.md`, `jefe-desarrollo.md`, `jefe-calidad.md`, `jefe-entregas.md`, `jefe-diseno-3d.md`, `ejecutor.md`
- `tests/backend/helpers/db.js`, `agents.test.js`, `projects.test.js`, `approvals.test.js`, `messages.test.js`, `orchestration.test.js`, `realtime.test.js`
- `tests/e2e/base.spec.js`

Modificar:
- `docs/informacion_proyecto/modulos/core.md`, `realtime.md`, `orchestration.md`, `agents.md`, `projects.md`, `approvals.md`, `messages.md`, `frontend.md` (Estado actual) al cierre
- `docs/informacion_proyecto/memoria.md` al cierre

## Tests

| Archivo | Verifica | Tipo |
| --- | --- | --- |
| `tests/backend/agents.test.js` | Seed y API de agentes: CEO + 6 jefes | backend |
| `tests/backend/projects.test.js` | Proyectos, tareas, subtareas, dependencias y progreso | backend |
| `tests/backend/approvals.test.js` | Crear y resolver una autorización | backend |
| `tests/backend/messages.test.js` | Chat CEO, mensajes e historial | backend |
| `tests/backend/orchestration.test.js` | Flujo declarado encargo → CEO → jefe → ejecutor → validación → entrega con runner falso | backend |
| `tests/backend/realtime.test.js` | Evento WebSocket al cambiar una tarea | backend |
| `tests/e2e/base.spec.js` | INT-001: dashboard, agentes, proyectos y chat CEO en el navegador | cliente (Playwright) |

## Tareas

| Id | Tarea | Subagente | Spec | Criterio de aceptación | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | Estructura, dependencias y scripts | implementador | [001](specs/001_estructura-proyecto.md) | `npm run test:backend`, `npm run test:e2e` y `npm run dev` definidos; Vite y Express arrancan | hecha |
| T002 | Core: Express, config, PostgreSQL y migración 001 | implementador | [002](specs/002_core-postgres.md) | `/api/health` responde ok con BD; migración idempotente | hecha |
| T003 | Agentes declarados: 8 `.md` y seed de departamentos y agentes | implementador | [003](specs/003_agentes-declarados.md) | `GET /api/agents` devuelve CEO + 6 jefes; los `.md` existen | en curso |
| T004 | Realtime: bus y WebSocket | implementador | [004](specs/004_realtime.md) | Un cliente WS recibe el evento al crear o cambiar una tarea | pendiente |
| T005 | Projects: proyectos, tareas, subtareas, dependencias y progreso | implementador | [005](specs/005_projects.md) | API completa y progreso calculado desde las tareas | pendiente |
| T006 | Approvals: modelo y API | implementador | [006](specs/006_approvals.md) | Crear, listar y resolver autorizaciones (pendiente/aprobada/rechazada) | pendiente |
| T007 | Messages: chat CEO, mensajes e historial | implementador | [007](specs/007_messages.md) | Conversaciones y mensajes persistidos; historial cronológico | pendiente |
| T008 | Orchestration: flujo declarado y runner inyectable | implementador | [008](specs/008_orchestration-flujo.md) | Flujo probado con runner falso; flujo "prompt empresa → landing con 3D" declarado | pendiente |
| T009 | Frontend Vue 3 + Pinia: dashboard, agentes, proyectos y chat CEO | implementador | [009](specs/009_frontend-base.md) | Las cuatro vistas funcionan contra la API | pendiente |
| T010 | Tests del sprint (Vitest + Playwright) | tester | [010](specs/010_tests-sprint-1.md) | Todos los tests de la tabla pasan | pendiente |
| T011 | Revisión final del sprint | revisor | [011](specs/011_revision.md) | Veredicto en `logs_revisor`; sin incumplimientos graves | pendiente |

## Modelos por rol

| Rol | Modelo |
| --- | --- |
| refinador | deepseek-v4.1-flash high |
| bootstrap | claude-haiku-5-5 medium |
| orquestador | deepseek-v4.1-flash max |
| implementador | hy4-flash high |
| tester | deepseek-v4.1-flash high |
| revisor | hy4-flash high |
| analista | claude-haiku-5-5 high |
| agente-phaser | deepseek-v4.1-flash high |
| agente-comfy | deepseek-v4.1-flash high |

## Reintentos

Límite: 2 intentos fallidos por tarea antes de escalar al analista (ver `docs/informacion_proyecto/workflow.md`).
