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
