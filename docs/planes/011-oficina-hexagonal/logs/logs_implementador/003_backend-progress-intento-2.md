# 003 — Backend: `progress` por agente (intento 2)

- Plan: 011-oficina-hexagonal
- Tarea: T004
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-22
- Intento: 2 de 2

## Qué se hizo

- Releídas la spec 004 y la reclamación del intento 1.
- Añadido `progress: 0` al objeto esperado por la aserción `toEqual` de `tests/backend/office-subagents.test.js:95`, que es la única comparación exacta que no incluía el campo nuevo.
- Ejecutados los dos tests de oficina: `npx vitest run tests/backend/office.test.js tests/backend/office-subagents.test.js` → PASS (5), FAIL (0).

## Por qué

- El código del intento 1 ya cumplía el contrato de la spec (campo `progress` entero calculado desde PostgreSQL y verificado con 0, 50 y 100); el rojo venía únicamente de la aserción exacta, que esperaba 7 campos.
- No se debilitó la comprobación: se mantiene `toEqual` sobre el objeto completo, ahora con el octavo campo. El fixture ya produce `progress: 0` (1 tarea en `todo`, 0 `hechas` de 1), por lo que no hubo que cambiarlo.
- No se tocó el backend ni ningún test ajeno a oficina; el diff del test es una sola línea, sin arrow, spread, `.find`, `.forEach` ni ternarios.

## Archivos

- modificado: `tests/backend/office-subagents.test.js`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_implementador/003_backend-progress-intento-2.md`
- leído: `docs/planes/011-oficina-hexagonal/specs/004_backend-progress.md`, `docs/planes/011-oficina-hexagonal/logs/logs_implementador/002_backend-progress.md`, `tests/backend/office-subagents.test.js`.

## Resultado

- Criterio "`progress` entero 0-100 en cada agente y subagente": **cumplido** (verificado en el intento 1 con 0, 50 y 100; el código no se ha modificado).
- Criterio "tests existentes de oficina en verde": **cumplido** — `PASS (5) FAIL (0)` para `office.test.js` y `office-subagents.test.js`.
- `node --check` del test modificado correcto.

## Problemas y pendientes

- Ninguno para T004. La aserción del nuevo test `office-progress.test.js` sigue correspondiendo a T007.
