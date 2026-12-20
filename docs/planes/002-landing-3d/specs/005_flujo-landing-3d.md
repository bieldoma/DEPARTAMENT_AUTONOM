# T005 — Flujo completo: prompt de empresa → landing con 3D

- Plan: 002-landing-3d
- Tarea: T005
- Subagente: implementador

## Objetivo

Ejecutar de verdad el `FLOW_TEMPLATE` del plan 001: de un prompt de empresa a una landing page con 3D.

## Archivos

- `src/server/modules/orchestration/flow.js`
- `src/server/modules/orchestration/orchestration.routes.js`, `orchestration.service.js`
- `src/server/modules/projects/projects.service.js`

## Pasos

1. `POST /api/encargos` con `{ prompt }`: crea el proyecto y la conversación con el CEO.
2. Etapas: el CEO analiza → asigna departamentos (Análisis, Creativo, Diseño 3D, Desarrollo, Calidad, Entregas) → cada jefe ejecuta su parte (brandbook con Stitch, modelo con Blender, landing con Three.js) → validación → entrega.
3. Cada etapa actualiza estado del agente, tarea y progreso, y emite evento por `realtime`.
4. El resultado queda en `storage/projects/<id>/landing/` junto al `.glb`.
5. Fallos: la tarea pasa a `reabierta` (hasta 2 intentos) y después a `bloqueada`.

## Criterio de aceptación

- Con el runner de prueba, `POST /api/encargos` deja proyecto, tareas por departamento, progreso y landing ensamblada; con el runner real de OpenCode el flujo se ejecuta con los agentes declarados.

## Límites

- No ampliar a servicios que no estén en `proyecto.md`. No escribir tests.
