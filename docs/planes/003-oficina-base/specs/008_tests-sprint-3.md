# T008 — Tests del sprint 3

- Plan: 003-oficina-base
- Tarea: T008
- Subagente: tester

## Objetivo

Probar el backend de la oficina y la oficina en el navegador.

## Archivos

- `tests/backend/office.test.js`
- `tests/e2e/office.spec.js`

## Pasos

1. Prefijos `TXXX-` e `INT-NNN-`.
2. Backend: `GET /api/office/state` con salas, puestos y los 6 jefes.
3. `INT-003` con Playwright MCP: abrir la oficina, esperar el canvas Phaser, comprobar que hay 6 jefes y que al seleccionar uno se abre la ficha. Registrar pasos, URL y resultado en `logs_tester`.

## Criterio de aceptación

- Todos los tests de la tabla de tests del plan pasan.

## Límites

- No corregir código de la aplicación.
