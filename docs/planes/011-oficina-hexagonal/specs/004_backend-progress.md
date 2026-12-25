# T004 — Backend: `progress` por agente en el estado de la oficina

- Plan: 011-oficina-hexagonal
- Tarea: T004
- Subagente: implementador

## Objetivo

Añadir a `GET /api/office/state` un campo `progress` (0-100) por agente y subagente, derivado de sus tareas en PostgreSQL.

## Contexto

- `office.service.js` construye `agents` (todos) y `subagents` (activos) con `id`, `name`, `department`, `status`, `roomId`, `position`, `sprite`.
- La tabla `tasks` tiene `assignee_id` y `status` (`hecha` = terminada).
- Sin aleatoriedad: el valor sale siempre de la base de datos.

## Contrato

- `GET /api/office/state` → `agents[]` y `subagents[]` añaden `progress: number` entero 0..100.
- Cálculo: `progress = total === 0 ? 0 : Math.round(100 * hechas / total)`, con `total` = tareas asignadas al agente y `hechas` = tareas con `status = 'hecha'`.
- Sin tareas asignadas → `progress: 0`.
- No cambian la ruta, los códigos de error ni los campos existentes.

## Pasos

1. `office.repository.js`: nueva consulta `listProgressByAgent()` que devuelve `agent_id`, `total` y `hechas` agrupados por `assignee_id` (solo `assignee_id` no nulo).
2. `office.service.js`: una sola llamada por petición; asignar `progress` a cada agente y subagente; 0 si no aparece en el resultado.
3. Estilo del proyecto: ESM, `for`, funciones declaradas, sin `.find`/spread/`forEach`/arrow (skill `codigo-biel`).

## Archivos

- Modificar: `src/server/modules/office/office.repository.js`, `src/server/modules/office/office.service.js`.
- Tests: `tests/backend/office-progress.test.js` (los escribe T007).

## Criterio de aceptación

- Dado un agente sin tareas, cuando se llama a `GET /api/office/state`, entonces su `progress` es 0.
- Dado un agente con 2 tareas y 1 `hecha`, entonces `progress` es 50; con todas `hecha`, 100.
- Los tests existentes de oficina (`office.test.js`, `office-subagents.test.js`) siguen en verde.

## Límites

- No tocar el frontend ni `src/game`.
