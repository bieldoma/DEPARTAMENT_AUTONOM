# Módulo agents

## Responsabilidad

Catálogo de la organización: departamentos, jefes y subagentes; su estado actual, especialidad e historial.

## Especificación

- Departamentos fijos: Análisis, Creativo, Desarrollo, Calidad, Entregas, Diseño 3D. Extensible a nuevos.
- Cada agente: nombre, departamento, tipo (CEO, jefe, subagente), especialidad, responsabilidades, estado actual, proyecto y tarea en curso.
- El número de agentes activos es dinámico.
- Historial de trabajo, resultados y comunicaciones consultable al seleccionar un agente.

## Flujo

1. Al asignarse una tarea se registra o activa el agente.
2. `orchestration` cambia su estado según la actividad real.
3. La interfaz y la oficina leen el estado.

## Permisos

- Escritura: solo el backend (`orchestration`).
- Lectura: interfaz de gestión y oficina.

## Estado actual

2026-12-20 — plan 001-fundacion-agencia (T003): 8 declaraciones en `.opencode/agents/` (CEO, 6 jefes `primary` y `ejecutor` `subagent`, modelo `opencode-go/deepseek-v4.1-flash#high`) y módulo `src/server/modules/agents/` con seed idempotente de 6 departamentos, CEO y 6 jefes. API: `GET /api/agents`, `GET /api/agents/:id`, `GET /api/departments`. `changeStatus` en el service (emite `agent.updated`) y estado `waiting_instructions` añadido; lo usa `approvals`. Vista `AgentsView.vue`. Pendiente: ruta PATCH de estado e historial por agente.

2026-12-20 — plan 003-oficina-base (T003, T007): módulo `src/server/modules/office/` (`office.repository.js`, `office.service.js`, `office.controller.js`, `office.routes.js`) con `GET /api/office/state` (8 salas, 7 puestos y los 6 jefes + CEO con su estado real de la BD, posición y sprite), montado en `src/server/app.js`; los cambios de estado siguen emitiendo `agent.updated` por `realtime` desde `agents.service.changeStatus`. Ficha del agente en la interfaz (`AgentDetailView.vue`) con datos de `/api/agents/:id`, `/api/projects` (y sus tareas) y `/api/activity`. Probado por `tests/backend/office.test.js`.
