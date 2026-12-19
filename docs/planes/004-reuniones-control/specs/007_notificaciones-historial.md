# T007 — Notificaciones e historial de actividad

- Plan: 004-reuniones-control
- Tarea: T007
- Subagente: implementador

## Objetivo

Avisar de los eventos relevantes y mostrar el historial cronológico.

## Archivos

- `src/server/modules/notifications/notification.model.js`, `notifications.repository.js`, `notifications.service.js`, `notifications.controller.js`, `notifications.routes.js`
- `src/client/views/NotificationsView.vue`, `ActivityView.vue`
- `src/client/App.vue`

## Pasos

1. `notifications`: eventos que requieren atención del propietario (autorizaciones, bloqueos, finalización de proyecto, revisiones).
2. `GET /api/notifications`, `POST /api/notifications/:id/read`.
3. `Activity.vue`: historial cronológico de `events` con filtro por proyecto o agente.
4. Textos en catalán.

## Criterio de aceptación

- Al crear una autorización o bloquear una tarea aparece una notificación y una entrada en el historial.

## Límites

- No reescribir el bus de eventos. No escribir tests.
