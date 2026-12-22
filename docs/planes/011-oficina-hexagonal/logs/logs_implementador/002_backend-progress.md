# 002 — Backend: `progress` por agente en el estado de la oficina

- Plan: 011-oficina-hexagonal
- Tarea: T004
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-22
- Intento: 1 de 2

## Qué se hizo

- `office.repository.js`: nueva consulta `listProgressByAgent()` que agrupa `tasks` por `assignee_id` (excluyendo nulos) y devuelve `agent_id`, `total` y `hechas` (`COUNT(*) FILTER (WHERE status = 'hecha')`). Se expone en el objeto devuelto por la fábrica.
- `office.service.js`: una sola llamada a la nueva consulta por petición; se construye un diccionario por id de agente y un helper `calculateProgress()` que devuelve 0 sin fila o con `total === 0`, y `Math.round(100 * hechas / total)` en el resto. Se añade `progress` a cada entrada de `agents` y `subagents`, sin tocar los campos existentes.
- Verificación: `node --check` en ambos archivos; comprobación puntual del service con un repositorio simulado (2 tareas/1 hecha → 50, todas hechas → 100, sin tareas → 0, agente sin fila → 0).

## Por qué

- El cálculo sale solo de PostgreSQL, sin aleatoriedad, y se hace en el service porque es una regla de presentación del estado; el repository solo ejecuta SQL parametrizado y mapea filas.
- Se usa un diccionario por id y un bucle `for` en lugar de `.find()`, y `if` en lugar de ternarios, según las reglas de `codigo-biel`.
- El id se normaliza con `String(...)` porque `pg` devuelve los `bigint` como cadena tanto en `agents.id` como en `assignee_id`.
- No se modificaron tests ni archivos de frontend o `src/game`: quedan fuera de esta tarea.

## Archivos

- modificado: `src/server/modules/office/office.repository.js`
- modificado: `src/server/modules/office/office.service.js`
- leído: `docs/planes/011-oficina-hexagonal/specs/004_backend-progress.md`, `docs/planes/011-oficina-hexagonal/plan.md`, `docs/informacion_proyecto/workflow.md`, `tests/backend/office.test.js`, `tests/backend/office-subagents.test.js`, `tests/backend/helpers/db.js`, referencias de `codigo-biel`, `arquitectura-express-modular` y `postgresql-node`.

## Resultado

- Criterio "`progress` entero 0-100 en cada agente y subagente": **cumplido** (comprobado con valores 0, 50 y 100).
- Criterio "tests existentes en verde": **no cumplido en esta rama**. `npx vitest run tests/backend/office.test.js tests/backend/office-subagents.test.js` → 4 PASS, 1 FAIL. El fallo es `office-subagents.test.js:95`, donde `toEqual` compara un objeto exacto de 7 campos y ahora el subagente lleva 8 (`progress`). El código añade el campo que la spec exige; la aserción debe ajustarse en T007.
- Sin errores de sintaxis (`node --check`) y sin patrones prohibidos en el diff (`=>`, `...`, `.forEach(`, `.find(`, ternarios).

## Problemas y pendientes

- T007 (tester) debe añadir `progress: 0` al objeto esperado en `office-subagents.test.js:95`: ese subagente tiene 1 tarea en `todo` (0 `hechas` de 1), por lo que su `progress` es 0. No se tocó el test porque los tests son competencia del tester.
