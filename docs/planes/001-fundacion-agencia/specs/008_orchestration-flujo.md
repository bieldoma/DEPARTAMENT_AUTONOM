# T008 — Orchestration: flujo declarado y runner inyectable

- Plan: 001-fundacion-agencia
- Tarea: T008
- Subagente: implementador

## Objetivo

Declarar el flujo de la agencia y probarlo con un runner inyectable. El flujo "prompt de empresa → landing page con 3D" queda declarado, no ejecutado.

## Archivos

- `src/server/modules/orchestration/flow.js`, `runner.js`, `orchestration.service.js`, `orchestration.controller.js`, `orchestration.routes.js`, `utils/`

## Pasos

1. `flow.js` declara las etapas: `intake` (propietario → CEO) → `plan` (CEO: departamentos y tareas) → `delegate` (jefe → ejecutor) → `execute` → `validate` → `deliver`.
2. `FLOW_TEMPLATE` declara como dato el flujo de negocio `prompt de empresa → landing page con 3D` (etapas por departamento: Análisis, Creativo, Desarrollo, Calidad, Entregas, Diseño 3D); no se ejecuta.
3. `runner.js`: interfaz `run(agentName, prompt, context)`; por defecto un runner de prueba con resultado fijo; el real de OpenCode llega en el plan 002.
4. `POST /api/projects/:id/plan` ejecuta `plan` con el runner y crea tareas desde la respuesta.
5. Trazabilidad: `requestedBy`, `executedBy`, `validatedBy` en tareas y eventos.

## Criterio de aceptación

- Con el runner de prueba, un encargo recorrido hasta `deliver` deja proyecto, tareas, estados y validación trazados.

## Límites

- Sin llamadas reales a OpenCode ni a LLM. No escribir tests.
