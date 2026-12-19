# T004 — Autorizaciones: interfaz aprobar/rechazar

- Plan: 004-reuniones-control
- Tarea: T004
- Subagente: implementador

## Objetivo

Que el propietario vea las acciones pendientes de autorización y decida.

## Archivos

- `src/client/views/ApprovalsView.vue`
- `src/client/components/approvals/ApprovalCard.vue`
- `src/client/App.vue`

## Pasos

1. Lista de autorizaciones `pending` con agente, tipo, acción, motivo y contexto.
2. Botones `Aprovar` y `Rebutjar` que llaman a la API; historial de resueltas.
3. El estado del agente solicitante se muestra en espera hasta que se resuelva.
4. Textos en catalán; aviso visible en el menú cuando hay pendientes.

## Criterio de aceptación

- Una autorización pendiente se ve, se aprueba o rechaza y desaparece de pendientes.

## Límites

- No cambiar la API de `approvals` salvo necesario. No escribir tests.
