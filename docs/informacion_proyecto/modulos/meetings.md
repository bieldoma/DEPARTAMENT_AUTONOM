# Módulo meetings

## Responsabilidad

Reuniones internas entre agentes.

## Especificación

- Reunión: objetivo, motivo, participantes, departamento responsable, contexto, conversaciones, decisiones, conclusiones y tareas resultantes.
- Historial, transcripciones o resúmenes y decisiones consultables.
- En la oficina, los participantes pasan a estado "en reunión" y se sitúan en la sala.

## Flujo

1. El CEO o un jefe convoca la reunión.
2. Los participantes aportan y se registra la conversación.
3. Se guardan decisiones y conclusiones.
4. Las conclusiones pueden crear tareas en `projects`.

## Permisos

- Escritura: backend.
- Lectura: interfaz de gestión y oficina.

## Estado actual

2026-12-21 — plan 004-reuniones-control (T001, T002): módulo `src/server/modules/meetings/` (model, repository, service, controller, routes) con tablas `meetings`, `meeting_participants` (con `previous_status`) y `meeting_messages` en `002_meetings_clients_deliverables.sql`, más `tasks.meeting_id`; endpoints `POST/GET /api/meetings`, `GET /api/meetings/:id`, `POST /api/meetings/:id/messages`, `POST /api/meetings/:id/close`; alta y cierre en transacción con restauración de estados y creación de tareas resultantes; eventos `meeting.*`, `task.updated` y `agent.updated`. Vistas `MeetingsView.vue`, `MeetingDetailView.vue` y componente `MeetingChat.vue` (rutas `/meetings` y `/meeting`) en catalán; la lista completa participantes con `GET /:id`. En la oficina, ver módulo `office`. Probado por `tests/backend/meetings.test.js` e `INT-004`.
