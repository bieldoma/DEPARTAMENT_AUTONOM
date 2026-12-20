# Módulo messages

## Responsabilidad

Comunicación: chat principal con el CEO, mensajes entre agentes, informes, notificaciones e historial de actividad.

## Especificación

- El chat con el CEO es la puerta de entrada del propietario: encargos, estado, cambios, explicaciones y resultados.
- El propietario puede consultar los mensajes entre agentes y departamentos.
- Notificaciones para eventos relevantes y para acciones pendientes de aprobación.
- Historial de actividad cronológico.

## Flujo

1. El propietario escribe al CEO.
2. El CEO responde y delega; los mensajes derivados se guardan.
3. El propietario puede abrir cualquier conversación.

## Permisos

- Escritura: backend.
- Lectura: interfaz de gestión.

## Estado actual

2026-12-20 — plan 001-fundacion-agencia (T007): módulo `src/server/modules/messages/` con `GET/POST /api/conversations` (`type`: `ceo|agent|meeting`), `GET/POST /api/conversations/:id/messages` (`senderType`: `owner|agent`) y `GET /api/activity` (últimos 50 eventos en orden cronológico). Cada mensaje emite `message.created`. Columnas reales de `001_init.sql` (`kind`, `content`, `sender_agent_id`). Vista `CeoChatView.vue` para enviar y leer mensajes. Pendiente (plan 004): `meetingId` y reuniones; sin llamadas a OpenCode (plan 002).
