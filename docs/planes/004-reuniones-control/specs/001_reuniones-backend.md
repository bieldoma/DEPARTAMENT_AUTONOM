# T001 — Reuniones: backend y API

- Plan: 004-reuniones-control
- Tarea: T001
- Subagente: implementador

## Objetivo

Persistir y servir las reuniones internas.

## Archivos

- `src/server/modules/meetings/meeting.model.js`, `meetings.repository.js`, `meetings.service.js`, `meetings.controller.js`, `meetings.routes.js`
- `src/server/db/migrations/002_meetings_clients_deliverables.sql`

## Pasos

1. Tabla `meetings`: `id`, `projectId`, `objective`, `reason`, `departmentId`, `context`, `status`, `conclusions`, `decisions`, `createdAt`.
2. Tabla `meeting_participants` (`meetingId`, `agentId`) y `meeting_messages` (`meetingId`, `senderId`, `body`, `createdAt`).
3. `POST /api/meetings`, `GET /api/meetings`, `GET /api/meetings/:id`, `POST /api/meetings/:id/messages`, `POST /api/meetings/:id/close`.
4. Al cerrar: guarda conclusiones y decisiones y puede crear tareas resultantes en `projects`.
5. Los participantes pasan a estado `in_meeting`; al cerrar vuelven a su estado anterior. Emite eventos por `realtime`.

## Criterio de aceptación

- Una reunión con mensajes, decisiones, conclusiones y tareas resultantes se guarda y se recupera completa.

## Límites

- Sin interfaz. No escribir tests.
