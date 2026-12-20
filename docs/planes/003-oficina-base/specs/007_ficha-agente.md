# T007 — Ficha de agente

- Plan: 003-oficina-base
- Tarea: T007
- Subagente: implementador

## Objetivo

Mostrar la ficha completa del agente al seleccionarlo en la oficina o en la lista.

## Archivos

- `src/client/views/AgentDetailView.vue`
- `src/client/stores/office.store.js`

## Pasos

1. Campos: nombre e identidad, departamento, especialidad, responsabilidades, estado actual, proyecto, tarea en curso, progreso, último mensaje, historial de trabajo, resultados y comunicaciones.
2. Se abre al recibir `onAgentSelected` de Phaser o al pulsar un agente en `Agents.vue`.
3. Datos desde `/api/agents/:id` y sus tareas, mensajes y eventos.
4. Textos en catalán.

## Criterio de aceptación

- Al seleccionar un jefe en la oficina, la ficha muestra todos los campos con datos reales.

## Límites

- Sin Phaser. No escribir tests.
