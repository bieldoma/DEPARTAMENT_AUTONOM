# Módulo realtime

## Responsabilidad

Canal WebSocket único para sincronizar en tiempo real la interfaz de gestión y la oficina con los cambios del backend.

## Especificación

- El backend emite eventos de agentes, tareas, proyectos, reuniones, mensajes y autorizaciones.
- Al conectar, el cliente recibe el estado actual.
- Las órdenes de negocio van por la API REST; por el WebSocket solo viajan eventos del servidor.
- La oficina (Phaser) se actualiza solo con estos eventos: los estados visuales son consecuencia de actividad real.

## Flujo

1. Cambio en el backend.
2. Se guarda en PostgreSQL.
3. Se emite el evento por WebSocket.
4. Interfaz y oficina actualizan su estado.

## Permisos

- El backend emite; la interfaz y la oficina solo escuchan.

## Estado actual

2026-12-20 — plan 001-fundacion-agencia (T004): bus de eventos `createEventBus(database)` en `src/server/realtime/bus.js` (`emit(evento, payload)` persiste en `events` y difunde) y servidor WebSocket en `/ws` (`ws.js`) que envía `{ type: "hello" }` al conectar y reparte `{ type, payload }`. Eventos emitidos: `agent.updated`, `project.updated`, `task.updated`, `approval.created`, `approval.resolved`, `message.created` y `flow.*`. Cliente con reconexión en `src/client/services/ws.js` y `composables/useWebSocket.js`. Solo emisión servidor→cliente; sin latido ping/pong (nota de T011); la persistencia del evento no se espera (consistencia eventual de `/api/activity`).
