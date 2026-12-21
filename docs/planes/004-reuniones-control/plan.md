# Plan 004 — Reuniones, autorizaciones, clientes y entregables (sprint 4)

- estado: en curso
- sprint: 4

## Alcance

- Reuniones internas: crear, participantes, conversaciones, decisiones, conclusiones y tareas resultantes; vista con historial.
- Visualización en la oficina: los participantes en estado `en reunión` se sitúan en la sala.
- Autorizaciones: interfaz para aprobar o rechazar (modelo y API ya en el plan 001).
- Clientes y servicios; entregables y documentación; notificaciones e historial de actividad.

## Planes anteriores afectados

- [001-fundacion-agencia](../001-fundacion-agencia/plan.md): approvals, messages, projects.
- [003-oficina-base](../003-oficina-base/plan.md): escena Phaser.

## Estructura al acabar el sprint

Ver [estructura-sprint-4.md](../../informacion_proyecto/estructura-sprint-4.md).

## Archivos

Crear:
- `src/server/modules/meetings/`: `meeting.model.js`, `meetings.repository.js`, `meetings.service.js`, `meetings.controller.js`, `meetings.routes.js`
- `src/server/modules/clients/`: `client.model.js`, `clients.repository.js`, `clients.service.js`, `clients.controller.js`, `clients.routes.js`
- `src/server/modules/deliverables/`: `document.model.js`, `deliverable.model.js`, `deliverables.repository.js`, `deliverables.service.js`, `deliverables.controller.js`, `deliverables.routes.js`
- `src/server/modules/notifications/`: `notification.model.js`, `notifications.repository.js`, `notifications.service.js`, `notifications.controller.js`, `notifications.routes.js`
- `src/server/db/migrations/002_meetings_clients_deliverables.sql`
- `src/client/views/MeetingsView.vue`, `MeetingDetailView.vue`, `ApprovalsView.vue`, `ClientsView.vue`, `DeliverablesView.vue`, `NotificationsView.vue`, `ActivityView.vue`
- `src/client/components/meetings/MeetingChat.vue`, `components/approvals/ApprovalCard.vue`
- `tests/backend/meetings.test.js`, `clients.test.js`, `deliverables.test.js`
- `tests/e2e/gestion.spec.js`

Modificar:
- `src/game/scenes/OfficeScene.js`, `src/game/systems/OfficeLayout.js` (sala de reuniones)
- `src/client/App.vue` (rutas y menú)
- `docs/informacion_proyecto/modulos/meetings.md`, `approvals.md`, `clients.md`, `deliverables.md`, `messages.md`, `office.md`, `frontend.md` (Estado actual) al cierre
- `docs/informacion_proyecto/memoria.md` al cierre

## Tests

| Archivo | Verifica | Tipo |
| --- | --- | --- |
| `tests/backend/meetings.test.js` | Reunión con conversación, decisiones, conclusiones y tareas resultantes | backend |
| `tests/backend/clients.test.js` | Clientes, servicios y relación con proyectos | backend |
| `tests/backend/deliverables.test.js` | Entregables y documentación asociados al proyecto | backend |
| `tests/e2e/gestion.spec.js` | INT-004: reuniones, autorizaciones, clientes y entregables en la interfaz | cliente (Playwright) |

## Tareas

| Id | Tarea | Subagente | Spec | Criterio de aceptación | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | Reuniones: backend y API | implementador | [001](specs/001_reuniones-backend.md) | Crear reunión, registrar conversación, decisiones, conclusiones y tareas resultantes | hecha (commits `129f934`, `6f12be0`, `4adbd4f`; verificado por HTTP real en BD nueva) |
| T002 | Reuniones: vista | implementador | [002](specs/002_reuniones-ui.md) | Lista y detalle con historial; se puede crear una reunión | hecha (commits `51701ad`, `aa17636`, `fc8028c`, `ef47ced`; build OK y smoke HTTP real) |
| T003 | Oficina: participantes a la sala | agente-phaser | [003](specs/003_oficina-reunion.md) | Con estado `en reunión` el participante va a la sala; al terminar vuelve a su puesto | hecha (verificada en resumen; pendiente prueba en navegador en T008; incluye fix de `Bridge.js` para `agent.updated`) |
| T004 | Autorizaciones: interfaz aprobar/rechazar | implementador | [004](specs/004_autorizaciones-ui.md) | Pendientes visibles y resolubles; el agente queda en espera hasta la respuesta | hecha (commits `d5d9076`, `e95461c`, `57d8a19`; build OK y HTTP real en BD nueva) |
| T005 | Clientes y servicios | implementador | [005](specs/005_clientes.md) | Alta y edición de cliente con sus proyectos | hecha (commits `b82a4cf`, `3627f06`, `e925e09`, `bee3e13`; build OK, 43 tests backend OK y smoke HTTP real) |
| T006 | Entregables y documentación | implementador | [006](specs/006_entregables.md) | Documentos y entregables por proyecto; validación de Calidad | reabierta (intento 1: commits `1d999e4`, `00f98c6`, `f02eb6e`, `ec952aa`; intento 2: `PATCH` de documento/entregable con id de otro proyecto actualiza la fila antes de devolver 404 en `deliverables.service.js`; corregir y cubrir con aserción de no modificación) |
| T007 | Notificaciones e historial de actividad | implementador | [007](specs/007_notificaciones-historial.md) | Avisos de eventos y aprobaciones; historial cronológico | hecha (commits `81105f5`, `2e2c3d4`, `e28e542`, `dbbd7db`; build OK, 43 tests backend OK y smoke HTTP real) |
| T008 | Tests del sprint | tester | [008](specs/008_tests-sprint-4.md) | Todos los tests de la tabla pasan | hecha (52/52 backend y 2/2 E2E `gestion.spec.js` en BD nueva; playbook MCP no disponible, verificado con Chromium real) |
| T009 | Revisión final | revisor | [009](specs/009_revision.md) | Veredicto en `logs_revisor` | pendiente |

## Modelos por rol

| Rol | Modelo |
| --- | --- |
| refinador | deepseek-v4.1-flash high |
| bootstrap | claude-haiku-5-5 medium |
| orquestador | deepseek-v4.1-flash max |
| implementador | hy4-flash high |
| tester | deepseek-v4.1-flash high |
| revisor | hy4-flash high |
| analista | claude-haiku-5-5 high |
| agente-phaser | deepseek-v4.1-flash high |
| agente-comfy | deepseek-v4.1-flash high |

## Reintentos

Límite: 2 intentos fallidos por tarea antes de escalar al analista.
