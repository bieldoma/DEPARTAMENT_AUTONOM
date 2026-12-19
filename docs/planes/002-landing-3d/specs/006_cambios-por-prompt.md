# T006 — Cambios por prompt del propietario

- Plan: 002-landing-3d
- Tarea: T006
- Subagente: implementador

## Objetivo

Que el propietario pida un cambio por prompt al CEO y el departamento afectado lo implemente.

## Archivos

- `src/server/modules/projects/projects.service.js`
- `src/server/modules/orchestration/flow.js`
- `src/server/modules/messages/messages.service.js`
- `src/server/db/migrations/003_revisions.sql`

## Pasos

1. Un mensaje del propietario en el chat del CEO pidiendo un cambio se registra como revisión del proyecto: `departmentId`, `prompt`, `reason`, `status`, `version`.
2. El CEO (runner) decide el departamento afectado y crea la tarea de revisión.
3. El departamento re-ejecuta su parte y genera una nueva versión del artefacto (`v2`, `v3`...).
4. `GET /api/projects/:id/revisions` lista las revisiones.

## Criterio de aceptación

- Pedir un cambio sobre una landing existente crea la revisión, la asigna al departamento y deja una nueva versión del artefacto.

## Límites

- No escribir tests.
