# T007 — Messages: chat CEO, mensajes e historial

- Plan: 001-fundacion-agencia
- Tarea: T007
- Subagente: implementador

## Objetivo

Persistir las conversaciones con el CEO, los mensajes entre agentes y el historial de actividad.

## Archivos

- `src/server/modules/messages/conversation.model.js`, `message.model.js`, `messages.repository.js`, `messages.service.js`, `messages.controller.js`, `messages.routes.js`

## Pasos

1. Tablas `conversations` (`id`, `type`: `ceo|agent|meeting`, `projectId`, `meetingId`, `createdAt`) y `messages` (`id`, `conversationId`, `senderId`, `senderType`: `owner|agent`, `body`, `createdAt`).
2. `GET/POST /api/conversations`, `GET/POST /api/conversations/:id/messages`.
3. `GET /api/activity`: últimos eventos de `events` en orden cronológico.
4. Cada mensaje emite `message.created`.

## Criterio de aceptación

- Un mensaje enviado al CEO se guarda y se recupera con su remitente y fecha.

## Límites

- Sin interfaz. Sin llamar a OpenCode (eso es el plan 002). No escribir tests.
