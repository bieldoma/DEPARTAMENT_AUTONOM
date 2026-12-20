# 008 — Cambios por prompt del propietario

- Plan: 002-landing-3d
- Tarea: T006
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Un mensaje del propietario en una conversación del CEO vinculada a un proyecto con landing existente crea una revisión. El CEO (runner inyectable) clasifica el departamento afectado; se crea una tarea de revisión, se re-ejecuta solo el agente de ese departamento y se genera una nueva versión del artefacto en `storage/projects/<id>/landing/v2`, `v3`… La ruta `GET /api/projects/:id/revisions` lista las revisiones.

La tabla `revisions` guarda `project_id`, `department_id`, `task_id`, `prompt`, `reason`, `status`, `version` y `artifact_path`. El estado final es `done` (o `blocked` si el runner falla). La versión se calcula con `MAX(version) + 1`, empezando en 2 porque la v1 es la landing original.

## Por qué

- El mensaje del propietario es el disparador que pide la spec; solo se procesan mensajes con `senderType: 'owner'` para que las respuestas del CEO no generen revisiones en bucle.
- El filtro de entrada es la existencia real de `landing/index.html`, no el estado del proyecto: así el mensaje inicial de `runEncargo` no crea revisión (se envía antes de ensamblar la landing) y sí la crea cualquier cambio posterior.
- El departamento lo propone el runner en la etapa `revision` (`department` o `departmentId`). Como el runner de prueba no lo nombra, se conserva un respaldo por palabras clave declarado en `flow.js`, que resuelve al jefe y al agente del departamento ya sembrados. El runner sigue siendo inyectable y `ORCHESTRATION_RUNNER=test` no cambia.
- Se extrajo el ensamblado de la landing a `utils/landing.js` para que `runEncargo` y las revisiones usen el mismo código; el encargo inicial mantiene exactamente la misma ruta y contenido que antes.
- Se añadieron model, repository y los manejadores de controlador/ruta que la spec no enumeraba pero que el criterio de aceptación exige para persistir y listar. No se añadió ningún endpoint nuevo aparte del `GET` pedido.

## Archivos

- creado: src/server/db/migrations/003_revisions.sql
- creado: src/server/modules/projects/revision.model.js
- creado: src/server/modules/projects/revisions.repository.js
- creado: src/server/modules/orchestration/utils/landing.js
- modificado: src/server/modules/projects/projects.service.js
- modificado: src/server/modules/projects/projects.controller.js
- modificado: src/server/modules/projects/projects.routes.js
- modificado: src/server/modules/messages/messages.service.js
- modificado: src/server/modules/orchestration/flow.js
- modificado: src/server/modules/orchestration/orchestration.service.js
- modificado: src/server/app.js
- leído: docs/planes/002-landing-3d/specs/006_cambios-prompt.md, plan.md, workflow.md, AGENTS.md, .opencode/agents/implementador.md y las referencias de codigo-biel, arquitectura-express-modular, postgresql-node y git-flow-plan indicadas en el rol
- creado: docs/planes/002-landing-3d/logs/logs_implementador/008_cambios-prompt.md

## Resultado

Criterio de aceptación cumplido. Verificación: `node --check` en los diez archivos JS tocados, sin hallazgos de arrows, spread, `forEach`, `find` ni ternarios; `npx vitest run tests/backend` → 15 pruebas pasan, 0 fallan. Comprobación ad hoc (script temporal fuera del repo, no entregado como test): `POST /api/encargos` → mensaje de cambio → `GET /api/projects/:id/revisions` devuelve dos revisiones con versiones 2 y 3, `departmentId` y `status: done`, tarea creada y `index.html` presente en `landing/v2` y `landing/v3`; el cambio de color se asignó a Creativo/agente-diseno y el del modelo 3D a Diseño 3D/agente-3d.

## Problemas y pendientes

- No se escriben tests: corresponden a T008. Convendría que cubran el listado de revisiones, la asignación de departamento, el incremento de versión y el rechazo de cambios sobre proyectos sin landing.
- La ruta de la landing versionada usa `../../3d/model.glb` para que la escena encuentre el modelo desde `landing/v2/`; la landing canónica se refresca con la ruta original `../3d/model.glb`.
- `003_revisions.sql` convive con `003_approvals_type.sql`; el runner ordena por nombre y aplica ambos sin conflicto (`003_approvals_type.sql` va antes).
- Sin otros pendientes de este intento; el registro en módulos y memoria se hace al cierre del plan.
