# 005 — T005 projects

- Plan: 001-fundacion-agencia
- Tarea: T005
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Delegada T005 en `implementador` con la spec `specs/005_projects.md` (depende de T001–T004, `hecha`). Verificado con el resumen del implementador y su log `005_projects.md`. T005 marcada `hecha`.

## Por qué

El log confirma el criterio contra `agency-pg`: CRUD de proyectos y tareas, `dependsOn` y `parentId` persistidos y devueltos, progreso 0 → 50 → 100 al marcar tareas `hecha` (subtareas directas de una tarea hecha excluidas), y emisión de `project.updated` / `task.updated` persistida en `events`. Añadió la migración `002_projects_plan.sql` (columna `plan`), correcto. Observación: `src/shared/` (`states.js`, `events.js`, `constants.js`) figura en la lista "Crear" de `plan.md` pero ninguna spec de tarea lo asigna; se anota para la revisión final (T011). No se crea fuera de las specs.

## Archivos

- modificado: `docs/planes/001-fundacion-agencia/plan.md` (T005 `hecha`)
- leído: `docs/planes/001-fundacion-agencia/specs/005_projects.md`, `docs/planes/001-fundacion-agencia/logs/logs_implementador/005_projects.md`

## Resultado

Criterio de aceptación: cumplido — API completa, progreso calculado desde las tareas, dependencias y subtareas guardadas y devueltas, eventos emitidos.

## Problemas y pendientes

`src/shared/` pendiente de decidir en T011 (está en la lista de archivos del plan, sin spec que lo asigne). Riesgos menores del log: `status` sin CHECK en BD; solo se excluyen subtareas directas en el progreso; FK inválidas dan 500. Siguiente tarea: T006.
