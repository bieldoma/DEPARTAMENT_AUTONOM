# Módulo frontend

## Responsabilidad

Interfaz de gestión independiente de Phaser (Vue 3 + Pinia): dashboard, chat CEO, proyectos, clientes, departamentos, agentes, tareas y planificación, reuniones, historial y actividad, notificaciones, documentación y entregables, configuración y autorizaciones.

## Especificación

- Se alterna entre la oficina virtual y las vistas de gestión.
- Muestra el estado y el progreso de cada departamento mientras se detalla un encargo.
- El propietario puede pedir cambios por prompt en el chat del CEO.
- Solo habla con la API REST y el WebSocket; nunca ejecuta agentes ni toca PostgreSQL.
- No importa Phaser.
- Errores visibles en catalán.

## Flujo

1. Carga el estado inicial por la API.
2. Escucha eventos por WebSocket.
3. Envía acciones a la API.

## Permisos

- Solo lectura y envío de órdenes al backend.

## Estado actual

2026-12-20 — plan 001-fundacion-agencia (T009): aplicación Vue 3 + Pinia en `src/client/` con router propio por History API (`router/index.js`), `services/api.js` (fetch a `/api`), `services/ws.js` (reconexión) y `composables/useWebSocket.js`, store `stores/agency.store.js` y cuatro vistas: `DashboardView.vue`, `AgentsView.vue`, `ProjectsView.vue` y `CeoChatView.vue`, con textos y errores en catalán (`utils/labels.ca.js`, `utils/format.js`). Se construye a `dist/client` y la sirve Express; en desarrollo Vite (5173) proxea `/api` y `/ws` a `:3000`. Sin Phaser. Probada por `INT-001` (Playwright). Pendiente: oficina virtual (plan 003) y autorizaciones UI (plan 004).

2026-12-20 — plan 002-landing-3d (T007): componente `components/projects/DepartmentProgress.vue` con estado, tarea en curso, último resultado y progreso de cada departamento actualizado en tiempo real por eventos `flow.*`; `CeoChatView.vue` permite lanzar un encargo (`POST /api/encargos`) y pedir cambios por proyecto; `ProjectsView.vue` añade pestañas de progreso por departamento y de revisiones (`GET /api/projects/:id/revisions`); `agency.store.js` normaliza los identificadores que PostgreSQL devuelve como texto (`sameId`), añade `createEncargo`, `loadRevisions` y `sendMessage(body, projectId)`; `services/api.js` añade `createEncargo` y `listRevisions`; `utils/labels.ca.js` añade etiquetas catalanas de revisiones y etapas. Probado por `INT-002` y `T007-` (Playwright).

2026-12-20 — plan 003-oficina-base (T006, T007): vista `OfficeView.vue` (ruta `/office`) que monta el canvas Phaser (`#office-canvas`) mediante el contrato de `src/game/main.js` y lo destruye al salir; store `stores/office.store.js` (estado de oficina y agente seleccionado); alternancia oficina ↔ gestión en `App.vue` y `router/index.js`; `useWebSocket.js` y `services/api.js` ampliados; vista `AgentDetailView.vue` (ruta `/agent`) con los 12 campos de la ficha del agente (identidad, departamento, especialidad, responsabilidades, estado, proyecto, tarea en curso, progreso, último mensaje, historial, resultados y comunicaciones) desde `/api/agents/:id`, `/api/projects` + tareas y `/api/activity`; se abre al seleccionar un jefe en la oficina o desde `AgentsView.vue`; `phaser@^3.90.0` añadido a `package.json` y `publicDir: '../../public'` en `vite.config.js`. Probada por `INT-003` (Playwright). Pendiente: autorizaciones UI (plan 004).

2026-12-21 — ajuste directo (rama `ajuste/oficina-sprites`, sobre el plan 003): `public/assets/escenas/` (`oficina-completa.png` y 8 salas top-down) y `public/assets/rooms/`, `rooms-final/` y `furniture/` añadidos como assets estáticos; aún no se pintan en el canvas Phaser de `OfficeScene.js`. Las escenas sustituyen visualmente a los mockups rechazados de `rooms-final/`. Pendiente: integrarlas en la escena y revisión de assets (plan 005).

2026-12-21 — plan 004-reuniones-control (T002, T004–T007): vistas `MeetingsView.vue` (`/meetings`), `MeetingDetailView.vue` (`/meeting`), `ApprovalsView.vue` (`/approvals`), `ClientsView.vue` (`/clients`), `DeliverablesView.vue` (`/deliverables`), `NotificationsView.vue` (`/notifications`) y `ActivityView.vue` (`/activity`), con `components/meetings/MeetingChat.vue` y `components/approvals/ApprovalCard.vue`; ampliados `App.vue`, `router/index.js`, `services/api.js`, `stores/agency.store.js` y `utils/labels.ca.js`; menú con aviso de autorizaciones pendientes y de notificaciones sin leer; textos y errores en catalán. E2E `tests/e2e/gestion.spec.js` (`INT-004`).

2026-12-21 — plan 006-integracion-final (T001, T003): `DashboardView.vue` con todos los contadores (proyectos activos, tareas y agentes por estado, autorizaciones pendientes, reuniones próximas y notificaciones sin leer) reutilizando el store existente; nueva vista `SettingsView.vue` (ruta `/settings` en `router/index.js` y acceso en `App.vue`) con versión desde `package.json`, enlace al repo, estado informativo de los cuatro MCP y ruta lógica de PostgreSQL sin credenciales; textos en catalán. E2E `tests/e2e/mvp.spec.js` (`INT-006`): encargo → landing 3D → oficina → reunión → autorización → entrega.
