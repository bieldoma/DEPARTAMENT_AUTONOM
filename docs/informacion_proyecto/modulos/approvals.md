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
