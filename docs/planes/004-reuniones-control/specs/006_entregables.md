# T006 — Entregables y documentación

- Plan: 004-reuniones-control
- Tarea: T006
- Subagente: implementador

## Objetivo

Organizar documentos, archivos y entregables de cada proyecto.

## Archivos

- `src/server/modules/deliverables/document.model.js`, `deliverable.model.js`, `deliverables.repository.js`, `deliverables.service.js`, `deliverables.controller.js`, `deliverables.routes.js`
- `src/server/db/migrations/002_meetings_clients_deliverables.sql`
- `src/client/views/DeliverablesView.vue`

## Pasos

1. Tablas `documents` (`projectId`, `title`, `path`, `kind`, `status`, `validatedBy`) y `deliverables` (`projectId`, `title`, `description`, `path`, `status`).
2. Estados del entregable: `draft`, `in_review`, `validated`, `delivered`.
3. `GET/POST/PATCH /api/projects/:id/documents` y `/deliverables`; la validación la registra Calidad (`validatedBy`).
4. `Deliverables.vue`: documentación y entregables por proyecto.
5. Textos en catalán.

## Criterio de aceptación

- Documentos y entregables se asocian a un proyecto y se marca y valida uno de ellos.

## Límites

- No escribir tests.
