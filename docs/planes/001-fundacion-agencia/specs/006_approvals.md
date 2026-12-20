# T006 — Approvals: autorizaciones de acciones sensibles

- Plan: 001-fundacion-agencia
- Tarea: T006
- Subagente: implementador

## Objetivo

Modelo y API de las acciones pendientes de autorización del propietario.

## Archivos

- `src/server/modules/approvals/approval.model.js`, `approvals.repository.js`, `approvals.service.js`, `approvals.controller.js`, `approvals.routes.js`

## Pasos

1. Tabla `approvals`: `id`, `agentId`, `projectId`, `type`, `action`, `reason`, `context`, `status` (`pending|approved|rejected`), `resolvedAt`.
2. Tipos: `expense`, `credentials`, `publish`, `deploy`, `irreversible_delete`, `client_risk`.
3. `POST /api/approvals`, `GET /api/approvals?status=pending`, `POST /api/approvals/:id/approve`, `POST /api/approvals/:id/reject`.
4. Al crearse, el agente pasa a `waiting_instructions`; al resolverse se guarda `resolvedAt`.
5. Emite `approval.created` y `approval.resolved`.

## Criterio de aceptación

- Se crea una autorización, se lista como `pending`, se aprueba o rechaza y cambia de estado.
- Una autorización resuelta no se puede volver a resolver.

## Límites

- Sin interfaz de aprobación (plan 004). No escribir tests.
