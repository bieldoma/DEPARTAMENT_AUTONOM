# Módulo approvals

## Responsabilidad

Control de las acciones sensibles que requieren autorización del propietario.

## Especificación

- Tipos: gastos o pagos, uso de credenciales sensibles, publicaciones externas, despliegues importantes, eliminaciones irreversibles y acciones que comprometan información o sistemas de clientes.
- Cada solicitud guarda: agente que la pide, acción, motivo, contexto y estado (pendiente, aprobada, rechazada).
- El agente queda en estado "esperando instrucciones" hasta la respuesta.
- Modelado e implementado desde el sprint 1; la interfaz para aprobar o rechazar llega más tarde.

## Flujo

1. El agente pide la acción.
2. El backend crea la solicitud y notifica al propietario.
3. El propietario aprueba o rechaza.
4. El agente continúa o se detiene.

## Permisos

- Decisión: solo el propietario.
- Creación: agentes a través de `orchestration`.

## Estado actual

2026-12-20 — plan 001-fundacion-agencia (T006): módulo `src/server/modules/approvals/` con `POST /api/approvals`, `GET /api/approvals?status=pending` y `POST /api/approvals/:id/approve|reject`; tipos `expense`, `credentials`, `publish`, `deploy`, `irreversible_delete`, `client_risk` y estados `pending|approved|rejected` (migración `003_approvals_type.sql`). Al crear, el agente pasa a `waiting_instructions`; al resolver se guarda `resolvedAt` y una autorización resuelta no se puede volver a resolver (409). Emite `approval.created` y `approval.resolved`. Pendiente (plan 004): interfaz de aprobar/rechazar y estado del agente al resolver.

2026-12-21 — plan 004-reuniones-control (T004): interfaz `ApprovalsView.vue` (ruta `/approvals`) y componente `ApprovalCard.vue` con pendientes (agente, tipo, acción, motivo y contexto), botones `Aprovar`/`Rebutjar`, historial de resueltas y aviso de pendientes en el menú; el estado «Esperant instruccions» del agente se muestra mientras la solicitud está pendiente y la vista se refresca con `approval.created`/`approval.resolved` por WS. Sin cambios en la API de `approvals`. Nota: el backend no restaura el estado del agente al resolver (sigue en `waiting_instructions`).
