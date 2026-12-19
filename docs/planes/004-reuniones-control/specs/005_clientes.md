# T005 — Clientes y servicios

- Plan: 004-reuniones-control
- Tarea: T005
- Subagente: implementador

## Objetivo

Gestionar clientes, servicios y su relación con los proyectos.

## Archivos

- `src/server/modules/clients/client.model.js`, `clients.repository.js`, `clients.service.js`, `clients.controller.js`, `clients.routes.js`
- `src/server/db/migrations/002_meetings_clients_deliverables.sql`
- `src/client/views/ClientsView.vue`

## Pasos

1. Tablas `clients` y `services` (catálogo editable: webs corporativas, landing pages, frontend, backend, formularios, integraciones, automatizaciones, identidad creativa, recursos y experiencias 3D).
2. `GET/POST/PATCH /api/clients`; relacionar proyecto con cliente (`clientId` en `projects`).
3. `Clients.vue`: alta, edición, proyectos de cada cliente.
4. Textos en catalán.

## Criterio de aceptación

- Un cliente se crea y muestra sus proyectos; el catálogo de servicios se puede editar.

## Límites

- No escribir tests.
