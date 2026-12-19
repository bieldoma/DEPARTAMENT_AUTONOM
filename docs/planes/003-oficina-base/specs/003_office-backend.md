# T003 — Backend: estado de la oficina

- Plan: 003-oficina-base
- Tarea: T003
- Subagente: implementador

## Objetivo

Exponer al frontend y a Phaser el estado de la oficina a partir de los datos reales.

## Archivos

- `src/server/modules/office/office.repository.js`, `office.service.js`, `office.controller.js`, `office.routes.js`
- `src/server/index.js` (montar `/api/office`)

## Pasos

1. `GET /api/office/state`: salas (despacho del CEO, 6 departamentos, sala de reuniones), puestos y agentes con `id`, nombre, departamento, estado, posición asignada y sprite.
2. Los estados son los de la base de datos (disponible, trabajando, investigando, programando, diseñando, revisando, en reunión, esperando instrucciones, bloqueado, finalizado, error).
3. Cada cambio de estado de agente emite `agent.updated` por `realtime`.

## Criterio de aceptación

- `GET /api/office/state` devuelve las salas y los 6 jefes con su estado real.

## Límites

- Sin Phaser. No escribir tests.
