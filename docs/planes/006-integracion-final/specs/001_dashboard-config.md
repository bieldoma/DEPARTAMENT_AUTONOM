# T001 — Dashboard completo y vista de configuración

- Plan: 006-integracion-final
- Tarea: T001
- Subagente: implementador

## Objetivo

Cerrar la interfaz con el dashboard general y la vista de configuración.

## Archivos

- `src/client/views/DashboardView.vue`
- `src/client/views/SettingsView.vue`
- `src/client/App.vue`

## Pasos

1. Dashboard: proyectos activos, tareas por estado, agentes por estado, autorizaciones pendientes, reuniones próximas, notificaciones sin leer.
2. `Settings.vue`: versión, repo, estado de los MCP (comfy-mcp, blender, open-design, playwright), ruta de PostgreSQL.
3. Textos en catalán; sin secretos visibles.

## Criterio de aceptación

- El dashboard refleja datos reales y la configuración muestra el estado de los MCP.

## Límites

- No escribir tests.
