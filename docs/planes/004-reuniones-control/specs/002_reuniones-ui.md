# T002 — Reuniones: vista

- Plan: 004-reuniones-control
- Tarea: T002
- Subagente: implementador

## Objetivo

Ver y crear reuniones desde la interfaz de gestión.

## Archivos

- `src/client/views/MeetingsView.vue`, `MeetingDetailView.vue`
- `src/client/components/meetings/MeetingChat.vue`
- `src/client/App.vue`

## Pasos

1. Lista de reuniones con objetivo, departamento, participantes y estado.
2. Detalle: contexto, conversación, decisiones, conclusiones y tareas resultantes.
3. Formulario para crear reunión (objetivo, motivo, departamento, participantes, contexto) y para cerrarla con conclusiones.
4. Textos en catalán.

## Criterio de aceptación

- Desde la vista se crea una reunión, se ve su conversación y se cierra con conclusiones.

## Límites

- Sin lógica de negocio en el cliente. No escribir tests.
