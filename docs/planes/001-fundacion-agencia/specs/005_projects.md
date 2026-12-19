# T005 — Projects: proyectos, tareas, subtareas y progreso

- Plan: 001-fundacion-agencia
- Tarea: T005
- Subagente: implementador

## Objetivo

API de proyectos y su plan de trabajo.

## Archivos

- `src/server/modules/projects/project.model.js`, `task.model.js`, `projects.repository.js`, `tasks.repository.js`, `projects.service.js`, `projects.controller.js`, `projects.routes.js`

## Pasos

1. `GET/POST /api/projects`, `GET/PATCH /api/projects/:id`.
2. Campos: `name`, `description`, `clientName`, `goals`, `requirements`, `departmentId`, `plan`, `status`, `progress`.
3. Tareas: `GET/POST /api/projects/:id/tasks`, `PATCH/DELETE /api/tasks/:id`; campos `title`, `description`, `parentId`, `dependsOn`, `priority`, `status`, `assigneeId`, `departmentId`.
4. Progreso: porcentaje de tareas `hecha` sobre el total (las subtareas de una tarea hecha no cuentan aparte).
5. Cada cambio emite evento por `realtime` y queda en `events`.

## Criterio de aceptación

- CRUD básico funciona; el progreso cambia al marcar una tarea `hecha`.
- Dependencia y subtarea se guardan y se devuelven.

## Límites

- Sin interfaz. No escribir tests.
