# 005 — Projects: proyectos, tareas, subtareas y progreso

- Plan: 001-fundacion-agencia
- Tarea: T005
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se creó el módulo `projects` con las siete capas de la spec: `project.model.js` y `task.model.js` (validación en el borde y mapeo de filas snake_case a la API camelCase), `projects.repository.js` y `tasks.repository.js` (SQL parametrizado), `projects.service.js` (orquestación, `HttpError` y emisión al bus), `projects.controller.js` y `projects.routes.js`. Se montó el router en `app.js` bajo `/api` con el `pool` y el `bus` inyectados. Se añadió la migración `002_projects_plan.sql` para la columna `plan`, ausente en `001_init.sql`.

Rutas: `GET/POST /api/projects`, `GET/PATCH /api/projects/:id`, `GET/POST /api/projects/:id/tasks`, `PATCH/DELETE /api/tasks/:id`. Cada alta o cambio emite `project.updated` o `task.updated` con el objeto mapeado como payload; el bus lo persiste en `events` y lo difunde por WS como `{ type, payload }`.

## Por qué

- El progreso se calcula en SQL dentro de `projects.repository.js` con una subconsulta correlacionada: `COUNT` de tareas `hecha` / total, excluyendo del denominador las subtareas directas de una tarea `hecha`. Así, marcar una tarea con hijos como `hecha` no cuenta esas subtareas aparte. Es un valor derivado: no se almacena columna `progress`.
- `clientName`, `goals`, `departmentId`, `parentId`, `dependsOn` y `assigneeId` son nombres de API; se mapean a `client`, `objectives`, `responsible_department_id`, `parent_task_id`, `depends_on` y `assignee_id`. Se reutilizó el patrón de `agents` (modelo con funciones puras, repositorio inyectado, service con `HttpError`, controller con `asyncHandler`).
- No se crearon `src/shared/states.js`, `events.js` ni `constants.js`: no figuran en los archivos de la spec de T005 (correspondían a T001) y los eventos se usan como literales, igual que `agent.updated` en T003/T004.
- No se restringió `status` a una lista cerrada: la spec no la define y `001_init.sql` no pone `CHECK` en `projects.status` ni `tasks.status`; se valida como texto no vacío. La lógica de progreso usa literalmente `hecha`, como exige la spec.
- Los `UPDATE` construyen las cláusulas desde claves validadas por el modelo con bucle y parámetros `$n`; nunca se concatenan valores del usuario.
- No se escribieron tests: la spec lo prohíbe. La verificación fue un script desechable en `%TEMP%/opencode` (fuera del repo) contra `agency-pg`.

## Archivos

- creado: `src/server/modules/projects/project.model.js`
- creado: `src/server/modules/projects/task.model.js`
- creado: `src/server/modules/projects/projects.repository.js`
- creado: `src/server/modules/projects/tasks.repository.js`
- creado: `src/server/modules/projects/projects.service.js`
- creado: `src/server/modules/projects/projects.controller.js`
- creado: `src/server/modules/projects/projects.routes.js`
- creado: `src/server/db/migrations/002_projects_plan.sql`
- modificado: `src/server/app.js`
- creado: `docs/planes/001-fundacion-agencia/logs/logs_implementador/005_projects.md`
- leído: `docs/planes/001-fundacion-agencia/specs/005_projects.md`, `docs/planes/001-fundacion-agencia/plan.md`, `docs/informacion_proyecto/modulos/projects.md`, `docs/informacion_proyecto/modulos/realtime.md`, `docs/informacion_proyecto/estructura-sprints.md`, `docs/informacion_proyecto/workflow.md`, `.opencode/agents/implementador.md`, `src/server/app.js`, `src/server/modules/agents/agents.service.js`, `src/server/db/migrations/001_init.sql`, `src/server/realtime/bus.js`, `src/server/realtime/ws.js`, `src/server/db/migrate.js`, `src/server/index.js`, `src/server/shared/*.js`, referencias de `arquitectura-express-modular`, `postgresql-node`, `websockets-ws`, `git-flow-plan` y `codigo-biel`
- incluido sin modificar: `docs/planes/001-fundacion-agencia/plan.md`, `docs/planes/001-fundacion-agencia/logs/logs_orquestador/004_t004-realtime.md`

## Resultado

Criterio de aceptación: **cumplido**. Script desechable contra PostgreSQL real (`agency-pg`), con `app.listen` efímero, `fetch` y un suscriptor directo al bus: `POST/GET/PATCH` de proyectos y tareas devolvieron 201/200; el progreso pasó de 0 a 50 al marcar `hecha` una tarea con una subtarea (la subtarea quedó excluida del denominador) y a 100 al marcar también la otra tarea; la dependencia `dependsOn` y el `parentId` se guardaron y devolvieron; `DELETE` de la subtarea devolvió 200. Se capturaron `project.updated` y `task.updated` en el bus y se comprobó su persistencia en `events`. Errores: id no numérico → 400, id inexistente → 404, `POST` sin `name` → 400 con `fields.name`. Los datos de prueba se borraron al final (0 proyectos, 0 tareas, 0 eventos); `002_projects_plan.sql` quedó registrado en `schema_migrations`. `node --check` pasó en los ocho archivos JavaScript y no aparecen `=>`, `...`, `.forEach(`, `.find(`, `require(` ni ternarios en el código nuevo.

## Problemas y pendientes

- Sin catálogo compartido de estados ni de eventos: T001 no dejó `src/shared/`, y esta spec no lo asigna. Si se crea en una tarea posterior, conviene sustituir los literales `hecha`, `project.updated` y `task.updated` por constantes.
- `shortcut` asumido: solo se excluyen las subtareas directas de una tarea `hecha` (no se recursa sobre nietos); suficiente para el criterio de aceptación, ampliable con una CTE recursiva si el plan de trabajo llega a más de un nivel.
- Las FK inválidas (p. ej. un `assigneeId` inexistente) siguen devolviendo 500 del manejo central; la conversión a 400 `INVALID_REFERENCE` no está en esta spec.
- T006/T007/T008 deben emitir sus propios eventos con el mismo patrón del service.
