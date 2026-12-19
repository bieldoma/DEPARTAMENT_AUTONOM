# T005 — Subagentes dinámicos en la oficina

- Plan: 005-recursos-animaciones
- Tarea: T005
- Subagente: agente-phaser

## Objetivo

Que los subagentes aparezcan en la oficina cuando se les asigna una tarea y se retiren al terminar.

## Archivos

- `src/game/scenes/OfficeScene.js`
- `src/server/modules/office/office.service.js`

## Pasos

1. El backend incluye en `/api/office/state` los subagentes activos (asignados a una tarea) con su departamento y estado.
2. Phaser crea un sprite en el espacio de su departamento cuando llega un subagente nuevo (`agent.updated`) y lo elimina al terminar.
3. Usa el sprite de reposo del jefe de su departamento como base mientras no haya sprites propios.
4. Seleccionable igual que un jefe.

## Criterio de aceptación

- Un subagente asignado aparece en la oficina y desaparece al terminar su tarea.

## Límites

- Solo `src/game/` y `src/server/office/`.
