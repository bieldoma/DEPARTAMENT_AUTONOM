# T010 — Tests del sprint 1 (Vitest + Playwright)

- Plan: 001-fundacion-agencia
- Tarea: T010
- Subagente: tester

## Objetivo

Escribir y ejecutar los tests de backend (Vitest) y de interfaz (Playwright MCP) del sprint 1.

## Archivos

- `tests/backend/agents.test.js`, `projects.test.js`, `approvals.test.js`, `messages.test.js`, `orchestration.test.js`, `realtime.test.js`
- `tests/e2e/base.spec.js`

## Pasos

1. Cada test lleva en el título el prefijo `TXXX-` o `INT-NNN-`.
2. Backend: base de datos de prueba (`agency_test`); los tests no tocan la base de desarrollo.
3. `INT-001` con Playwright MCP: dashboard, agentes, proyectos y chat CEO; registrar URL, pasos y resultado en `logs_tester`.
4. Ejecutar `npm run test:backend` y `npm run test:e2e`.

## Criterio de aceptación

- Todos los tests de la tabla de tests del plan pasan.
- Si algo falla no se adapta el test al bug: se registra en el log.

## Límites

- No corregir código de la aplicación.
