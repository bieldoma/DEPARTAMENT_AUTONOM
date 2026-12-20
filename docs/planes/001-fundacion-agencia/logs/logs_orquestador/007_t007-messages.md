# 007 — T007 messages

- Plan: 001-fundacion-agencia
- Tarea: T007
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Delegada T007 en `implementador` con la spec `specs/007_messages.md` (depende de T001–T006, `hecha`). Verificado con el resumen del implementador y su log `007_messages.md`. T007 marcada `hecha`.

## Por qué

El log confirma el criterio contra `agency-pg`: conversación CEO creada, mensaje `owner` guardado y recuperado con remitente y fecha, mensaje `agent` con agente real, `GET /api/activity` con `message.created` en orden cronológico, y evento `message.created` capturado en el bus. Se adaptó el mapeo a las columnas reales de `001_init.sql` (`kind`, `content`, `sender_agent_id`) sin migración; omitió `meetingId` porque no hay entidad `meetings` en el plan (correcto). Aceptables los avisos: persistencia del evento sin `await` (puede tardar milisegundos en `/api/activity`) y FK inválidas → 500 (ya anotado).

## Archivos

- modificado: `docs/planes/001-fundacion-agencia/plan.md` (T007 `hecha`)
- leído: `docs/planes/001-fundacion-agencia/specs/007_messages.md`, `docs/planes/001-fundacion-agencia/logs/logs_implementador/007_messages.md`

## Resultado

Criterio de aceptación: cumplido — el mensaje enviado al CEO se guarda y se recupera con remitente y fecha; historial cronológico.

## Problemas y pendientes

`meetingId` queda para el plan de reuniones (004). Persistencia del bus sin await (T010 debe tenerlo en cuenta). Siguiente tarea: T008.
