# 007 — Messages: chat CEO, mensajes e historial

- Plan: 001-fundacion-agencia
- Tarea: T007
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se creó el módulo `messages` con las seis capas de la spec: `conversation.model.js` (lista cerrada `ceo|agent|meeting`, validación pura en el borde y mapeo), `message.model.js` (lista cerrada `owner|agent`, validación de `body` y `senderId`, mapeo que deriva el remitente), `messages.repository.js` (SQL parametrizado para conversaciones, mensajes y eventos), `messages.service.js` (orquestación, `HttpError`, emisión al bus), `messages.controller.js` y `messages.routes.js`. Se montó el router en `app.js` bajo `/api` con el `pool` y el `bus` inyectados.

Rutas: `GET/POST /api/conversations`, `GET/POST /api/conversations/:id/messages` y `GET /api/activity`. Cada mensaje creado emite `message.created` con el mensaje mapeado como payload; el bus lo persiste en `events` y el historial devuelve los 50 eventos más recientes ordenados por `created_at DESC, id DESC`.

No hizo falta migración: `conversations`, `messages` y `events` ya están en `001_init.sql` y cubren el contrato con el mapeo `type → kind`, `body → content` y `senderId/senderType → sender_agent_id` (NULL = propietario, derivando `senderType` al recuperar). No se reescribieron `001`–`003`.

## Por qué

- La BD existente usa `kind` con `DEFAULT 'ceo'`, `content` y `sender_agent_id` anulable en lugar de los nombres conceptuales de la spec; se adaptó el mapeo a esas columnas en vez de añadir columnas duplicadas. El `type` de la API se valida contra `ceo|agent|meeting` en el modelo, y `senderType` se expone derivado del agente remitente.
- No se añadió `meetingId`: no hay entidad `meetings` ni endpoint de reuniones en este plan (aparecen en el plan 004), por lo que guardar una FK sin destino sería funcionalidad no pedida. Queda documentado aquí para el plan de reuniones.
- `GET /api/activity` devuelve los últimos 50 eventos, más recientes primero: "últimos eventos en orden cronológico" se resolvió como orden por fecha con desempate por id, reutilizando `idx_events_created_at`. El historial de una conversación, en cambio, se ordena ascendente (`created_at, id`) para leerse como chat.
- Se reutilizó el patrón de `projects`/`approvals`: fábricas con funciones declaradas, `asyncHandler`, respuestas `{ data }`, mensajes de error en catalán y códigos en inglés. Los eventos siguen siendo literales (`message.created`) porque T001 no dejó `src/shared/events.js` y los módulos anteriores hacen lo mismo.
- No se creó `messages.module.js` ni se emitieron eventos adicionales: el cableado vive en `app.js` y la spec solo pide `message.created`. No se tocó la interfaz (plan 009), no se llamó a OpenCode (plan 002) y no se escribieron tests (la spec lo prohíbe).
- La verificación fue un script desechable en `%TEMP%/opencode` (fuera del repo) contra `agency-pg`, con servidor HTTP efímero y `fetch`; los datos de prueba se borraron al final.

## Archivos

- creado: `src/server/modules/messages/conversation.model.js`
- creado: `src/server/modules/messages/message.model.js`
- creado: `src/server/modules/messages/messages.repository.js`
- creado: `src/server/modules/messages/messages.service.js`
- creado: `src/server/modules/messages/messages.controller.js`
- creado: `src/server/modules/messages/messages.routes.js`
- modificado: `src/server/app.js`
- creado: `docs/planes/001-fundacion-agencia/logs/logs_implementador/007_messages.md`
- leído: `AGENTS.md`, `docs/planes/001-fundacion-agencia/specs/007_messages.md`, `docs/planes/001-fundacion-agencia/plan.md`, `docs/informacion_proyecto/modulos/messages.md`, `docs/informacion_proyecto/workflow.md`, `.opencode/agents/implementador.md`, `src/server/app.js`, `src/server/db/migrations/001_init.sql`, `src/server/realtime/bus.js`, `src/server/realtime/ws.js`, `src/server/modules/approvals/approval.model.js`, `src/server/modules/approvals/approvals.repository.js`, `src/server/modules/approvals/approvals.service.js`, `src/server/modules/approvals/approvals.controller.js`, `src/server/modules/approvals/approvals.routes.js`, `src/server/modules/projects/projects.service.js`, `src/server/shared/validate.js`, `src/server/shared/errors.js`, `src/server/shared/http-error.js`, `src/server/shared/async-handler.js`, `src/server/config/env.js`, `src/server/index.js`, `.env.example`, referencias de `arquitectura-express-modular`, `postgresql-node`, `websockets-ws`, `git-flow-plan` y `codigo-biel`
- incluido sin modificar: `docs/planes/001-fundacion-agencia/plan.md`, `docs/planes/001-fundacion-agencia/logs/logs_orquestador/006_t006-approvals.md`

## Resultado

Criterio de aceptación: **cumplido**. Script desechable contra PostgreSQL real (`agency-pg`): `POST /api/conversations` devolvió 201 con `type: ceo`; `POST /api/conversations/:id/messages` guardó el mensaje y devolvió 201 con `body`, `senderType: owner`, `senderId: null` y `createdAt`; `GET /api/conversations/:id/messages` recuperó ese mismo mensaje con remitente y fecha; un mensaje con `senderType: agent` y un agente real devolvió 201 con su `senderId`; `GET /api/activity` devolvió 200 con `message.created` en el payload y orden cronológico; el bus capturó `message.created`; una conversación inexistente devolvió 404 y un mensaje vacío 400. `node --check` pasó en los siete archivos JavaScript tocados y el escaneo no encontró `=>`, `...`, `.forEach(`, `.find(`, `require(` ni ternarios en el código nuevo.

## Problemas y pendientes

- El bus de T004 persiste los eventos sin `await` (`emit` es síncrono), así que `message.created` puede aparecer en `/api/activity` unos milisegundos después de la respuesta del POST. La verificación esperó 300 ms; si un test comprueba el historial de forma inmediata, puede ser necesario sincronizar `emit` en el módulo realtime (fuera de esta spec).
- Las FK inválidas (`projectId` de conversación o `senderId` de agente inexistente) terminan en 500 del manejo central, igual que en T003/T005/T006; la conversión a 400 `INVALID_REFERENCE` no está en esta spec.
- `title` se acepta y se guarda, pero la spec no pide exponerlo en ninguna vista; la interfaz de chat CEO es de T009.
- Las migraciones no se tocaron: si el plan de reuniones necesita `meetingId`, deberá añadirlo con una migración nueva que referencie la tabla `meetings` cuando esta exista.
