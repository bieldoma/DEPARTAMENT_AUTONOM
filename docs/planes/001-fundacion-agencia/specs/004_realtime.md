# T004 — Realtime: bus de eventos y WebSocket

- Plan: 001-fundacion-agencia
- Tarea: T004
- Subagente: implementador

## Objetivo

Canal WebSocket por el que el backend empuja los cambios a la interfaz.

## Archivos

- `src/server/realtime/bus.js`, `ws.js`
- `src/server/index.js` (enlazar el WS)

## Pasos

1. `bus.js`: `emit(event)` guarda en `events` y lo reparte a los clientes conectados.
2. `ws.js`: servidor WebSocket en `/ws`; al conectar envía `{ type: "hello" }`.
3. Eventos mínimos: `task.updated`, `project.updated`, `agent.updated`, `message.created`, `approval.created`, `approval.resolved`.
4. Los módulos (projects, agents, messages, approvals) llaman a `bus.emit` al cambiar algo.

## Criterio de aceptación

- Al crear una tarea, un cliente WS conectado recibe `task.updated`.

## Límites

- El WS solo emite; no acepta órdenes de negocio. No escribir tests.
