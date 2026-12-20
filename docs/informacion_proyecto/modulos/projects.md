# Módulo projects

## Responsabilidad

Encargos y proyectos con su plan de trabajo y su progreso.

## Especificación

- Proyecto: nombre, descripción, cliente, objetivos, requisitos, departamento responsable, agentes participantes, plan de trabajo, tareas y subtareas, dependencias, prioridades, estados, progreso, reuniones relacionadas, decisiones, documentos, archivos, resultados, entregables e historial.
- Vista general y vista de detalle.
- El progreso se deriva del estado de las tareas.
- El propietario ve el estado y el avance de cada departamento dentro del proyecto.

## Flujo

1. El propietario hace un encargo al CEO.
2. El CEO crea el proyecto y el plan.
3. Los jefes crean tareas y subtareas.
4. Cada cambio de tarea actualiza el progreso y emite evento por `realtime`.

## Permisos

- Escritura: backend (CEO y jefes a través de `orchestration`).
- Lectura: interfaz de gestión.

## Estado actual

2026-12-20 — plan 001-fundacion-agencia (T005): módulo `src/server/modules/projects/` con `GET/POST /api/projects`, `GET/PATCH /api/projects/:id`, `GET/POST /api/projects/:id/tasks` y `PATCH/DELETE /api/tasks/:id` (campos de proyecto y tarea según la spec, con `parentId` y `dependsOn`). Progreso calculado en SQL: tareas `hecha` sobre el total, sin contar aparte las subtareas directas de una tarea `hecha`. Migración `002_projects_plan.sql` (columna `plan`). Emite `project.updated` y `task.updated`. Vista `ProjectsView.vue` con detalle, progreso y creación de proyecto y tarea. Pendiente: progreso con más de un nivel de subtareas; FK inexistentes devuelven 500 (nota de T011).
