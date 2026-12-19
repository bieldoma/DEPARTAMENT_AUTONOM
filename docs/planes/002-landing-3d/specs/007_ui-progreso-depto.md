# T007 — Interfaz: progreso por departamento y chat

- Plan: 002-landing-3d
- Tarea: T007
- Subagente: implementador

## Objetivo

Ver en tiempo real el estado y lo que va produciendo cada departamento, y pedir cambios desde el chat del CEO.

## Archivos

- `src/client/views/DepartmentProgress.vue`
- `src/client/views/CeoChat.vue`
- `src/client/views/Projects.vue`

## Pasos

1. `DepartmentProgress.vue`: por departamento, estado, tarea en curso, último resultado y progreso; se actualiza con los eventos WS.
2. `CeoChat.vue`: enviar un encargo (prompt de empresa) y ver la respuesta del CEO; enviar un cambio de un departamento.
3. `Projects.vue`: en el detalle, pestaña de progreso por departamento y lista de revisiones.
4. Textos en catalán.

## Criterio de aceptación

- Tras lanzar un encargo, la vista muestra el avance de cada departamento en tiempo real y permite pedir un cambio.

## Límites

- Sin Phaser. No escribir tests.
