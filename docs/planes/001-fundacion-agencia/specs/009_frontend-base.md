# T009 — Frontend Vue 3 + Pinia: base de gestión

- Plan: 001-fundacion-agencia
- Tarea: T009
- Subagente: implementador

## Objetivo

Interfaz de gestión mínima que consume la API y el WebSocket.

## Archivos

- `src/client/index.html`, `main.js`, `App.vue`, `router/index.js`, `services/api.js`, `services/ws.js`, `composables/useWebSocket.js`, `stores/agency.store.js`
- `src/client/views/DashboardView.vue`, `AgentsView.vue`, `ProjectsView.vue`, `CeoChatView.vue`
- `src/client/utils/labels.ca.js`, `utils/format.js`

## Pasos

1. `api.js`: `fetch` a `/api`; `ws.js`: cliente WebSocket con reconexión.
2. `stores/agency.js` (Pinia): agentes, departamentos, proyectos, tareas y conversación con el CEO.
3. `Dashboard.vue`: contadores de proyectos, tareas por estado y agentes por estado.
4. `Agents.vue`: lista de agentes con departamento, especialidad y estado.
5. `Projects.vue`: lista de proyectos, detalle con tareas y progreso; crear proyecto y tarea.
6. `CeoChat.vue`: conversación con el CEO (enviar y mostrar mensajes).
7. Textos y errores visibles en catalán; sin Phaser en `src/client`.

## Criterio de aceptación

- Con el servidor arrancado, las cuatro vistas cargan datos reales y reaccionan a los eventos WS.

## Límites

- Sin oficina virtual ni autorizaciones UI. No escribir tests.
