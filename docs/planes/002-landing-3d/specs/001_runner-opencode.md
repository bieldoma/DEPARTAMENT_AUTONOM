# T001 — Runner real de OpenCode

- Plan: 002-landing-3d
- Tarea: T001
- Subagente: implementador

## Objetivo

Conectar `orchestration` con OpenCode para lanzar a los agentes declarados.

## Archivos

- `src/server/modules/orchestration/opencode-runner.js`
- `src/server/modules/orchestration/runner.js`

## Pasos

1. `run(agentName, prompt, context)` usando la CLI o el SDK de OpenCode (p. ej. `opencode run --agent <name> <prompt>`) y devuelve texto y estado.
2. `runner.js` elige el runner según `ORCHESTRATION_RUNNER`: `test` (por defecto en tests) u `opencode`.
3. Timeout y errores controlados: el fallo queda en `events` y la tarea pasa a `reabierta`.
4. Trazabilidad `executedBy` en la tarea.

## Criterio de aceptación

- Con `ORCHESTRATION_RUNNER=opencode` y OpenCode disponible, `run("ceo", "...")` devuelve la respuesta del agente declarado.
- Con `ORCHESTRATION_RUNNER=test` los tests no llaman a OpenCode.

## Límites

- No cambiar los permisos de los agentes. No escribir tests.
