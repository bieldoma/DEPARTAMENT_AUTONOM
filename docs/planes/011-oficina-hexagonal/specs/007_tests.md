# T007 — Tests del plan

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Subagente: tester

## Objetivo

Escribir y ejecutar los tests de la tabla del plan y mantener en verde los existentes.

## Contexto

- Tests actuales de oficina: `tests/backend/office.test.js`, `tests/backend/office-subagents.test.js`, `tests/e2e/office.spec.js` (INT-003), `tests/e2e/office-anim.spec.js` (INT-005).
- E2E con Playwright MCP; los textos visibles están en catalán.

## Pasos

1. `tests/backend/office-progress.test.js` (backend, Vitest + PostgreSQL real): crear un agente de prueba y verificar en `GET /api/office/state` que `progress` es 0 sin tareas, 50 con 2 tareas y 1 `hecha`, y 100 con todas `hecha`; limpiar los datos al terminar.
2. `tests/e2e/office-mapa.spec.js` (INT-007, cliente, Playwright MCP): abrir la vista de la oficina; comprobar que el canvas carga sin errores de consola, que ocupa toda la ventana (ancho y alto del canvas ≈ ventana, sin scroll), que el estado incluye `progress` y que la escena muestra las salas (captura revisada por el tester). Registrar en el log lo comprobado con Playwright MCP.
3. Ajustar `tests/e2e/office.spec.js` y `office-anim.spec.js` si el nuevo mapa rompe suposiciones de posición/tamaño; no debilitar lo que verifican.
4. Ejecutar la suite backend completa y la E2E; registrar comandos, resultados y fallos en `logs_tester`.

## Archivos

- Crear: `tests/backend/office-progress.test.js`, `tests/e2e/office-mapa.spec.js`.
- Modificar si hace falta: `tests/e2e/office.spec.js`, `tests/e2e/office-anim.spec.js`.

## Criterio de aceptación

- Todos los tests de la tabla del plan pasan y el resto de la suite sigue en verde.

## Límites

- Solo `tests/`; si un fallo es de código, se informa al orquestador, no se corrige aquí.
