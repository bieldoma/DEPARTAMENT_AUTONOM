# T003 — E2E completos del MVP

- Plan: 006-integracion-final
- Tarea: T003
- Subagente: tester

## Objetivo

Recorrido completo del MVP de extremo a extremo.

## Archivos

- `tests/e2e/mvp.spec.js`

## Pasos

1. `INT-006` con Playwright MCP: encargo (prompt de empresa) → landing 3D → oficina → reunión → autorización → entrega.
2. Comprobar en cada paso el estado visible y que no hay errores de consola.
3. Ejecutar también la batería de backend (`npm run test:backend`).
4. Registrar URL, pasos y resultado en `logs_tester`.

## Criterio de aceptación

- `INT-006` pasa de extremo a extremo y la batería de backend sigue en verde.

## Límites

- No corregir código de la aplicación.
