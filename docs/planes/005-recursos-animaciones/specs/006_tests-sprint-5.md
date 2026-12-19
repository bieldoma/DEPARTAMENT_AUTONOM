# T006 — Tests del sprint 5

- Plan: 005-recursos-animaciones
- Tarea: T006
- Subagente: tester

## Objetivo

Probar los subagentes dinámicos y las animaciones de la oficina.

## Archivos

- `tests/backend/office-subagents.test.js`
- `tests/e2e/office-anim.spec.js`

## Pasos

1. Prefijos `TXXX-` e `INT-NNN-`.
2. Backend: subagente asignado presente en `/api/office/state` y ausente al terminar.
3. `INT-005` con Playwright MCP: la oficina carga tilesets y animaciones y muestra un subagente al asignársele una tarea. Registrar pasos, URL y resultado en `logs_tester`.

## Criterio de aceptación

- Todos los tests de la tabla de tests del plan pasan.

## Límites

- No corregir código de la aplicación.
