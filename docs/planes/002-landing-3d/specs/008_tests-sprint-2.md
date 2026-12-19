# T008 — Tests del sprint 2

- Plan: 002-landing-3d
- Tarea: T008
- Subagente: tester

## Objetivo

Escribir y ejecutar los tests del flujo real de landing con 3D.

## Archivos

- `tests/backend/design.test.js`
- `tests/backend/flow-landing.test.js`
- `tests/e2e/landing-3d.spec.js`

## Pasos

1. Prefijos `TXXX-` e `INT-NNN-` en los títulos.
2. Backend con runner de prueba (`ORCHESTRATION_RUNNER=test`).
3. `INT-002` con Playwright MCP: abrir la landing generada y comprobar canvas WebGL; sin errores de consola.
4. Registrar comandos, resultados y URL en `logs_tester`.

## Criterio de aceptación

- Todos los tests de la tabla de tests del plan pasan.

## Límites

- No corregir código de la aplicación.
