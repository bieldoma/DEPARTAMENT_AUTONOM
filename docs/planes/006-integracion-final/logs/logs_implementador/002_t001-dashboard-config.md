# 002 — Dashboard completo y vista de configuración

- Plan: 006-integracion-final
- Tarea: T001
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Ampliado `DashboardView.vue` con todos los contadores de la spec: proyectos totales y activos, tasques i agents per estat (ya existentes), autoritzacions pendents, reunions pròximes i notificacions sense llegir. Los tres últimos se leen del store existente (`pendingApprovalCount`, `unreadNotificationCount` y `meetings`), sin duplicar peticiones: las reuniones se cargan con la acción `store.loadMeetings()` en `onMounted`, porque `loadAll()` no las incluye.

Creado `SettingsView.vue` con versión (importada de `package.json` para evitar desincronización), repositorio (enlace a GitHub), estado de los cuatro MCP (comfy-mcp, blender, open-design y playwright) y ruta lógica de PostgreSQL. No se muestran credenciales: la ruta es `localhost:5432 / agency` y se indica explícitamente que los secretos se ocultan.

Registrada la ruta `/settings` en `src/client/router/index.js` y cableada en `App.vue` (import, función `goSettings`, enlace del menú y rama en el selector de vistas). Todos los textos visibles están en catalán.

## Por qué

El dashboard reutiliza el store único `agency.store.js` y los endpoints ya existentes; no se añadió ningún servicio ni petición nueva. La configuración no tiene endpoint en el backend (solo existe `/api/health`), y la spec no prevé cambios de backend para T001, así que se presenta como información estática y verificable, sin secretos. El enrutador real vive en `src/client/router/index.js`, no en `App.vue`: añadir la ruta allí es necesario para que `getRouteName('/settings')` resuelva la vista y el título; `App.vue` solo consume ese nombre.

## Archivos

- modificado: src/client/views/DashboardView.vue
- creado: src/client/views/SettingsView.vue
- modificado: src/client/router/index.js
- modificado: src/client/App.vue
- leído: docs/planes/006-integracion-final/specs/001_dashboard-config.md, docs/planes/006-integracion-final/plan.md, docs/informacion_proyecto/convenciones.md, docs/informacion_proyecto/workflow.md, src/client/stores/agency.store.js, src/client/services/api.js, src/client/router/index.js, src/client/utils/labels.ca.js, src/client/views/MeetingsView.vue, src/client/views/ApprovalsView.vue, src/client/App.vue, src/server/app.js, src/server/modules/core/core.routes.js, src/server/modules/core/core.controller.js, src/server/modules/meetings/meeting.model.js, src/server/config/env.js, package.json, vite.config.js, src/client/index.html

## Resultado

Criterio de aceptación: cumplido. El dashboard muestra todos los contadores con datos reales del store y la configuración muestra versión, repositorio y estado de los MCP. `npm run build` termina correctamente (56 módulos). No se escribieron tests, según el límite de la spec.

## Problemas y pendientes

- El estado de los MCP se muestra como "Configurat" según la configuración documentada en `stack.md`; no es un sondeo en tiempo real porque la app no expone ese dato y los MCP son herramientas de los agentes, no servicios del backend.
- La ruta `/settings` se añadió en `router/index.js` aunque la lista de archivos de la spec solo mencionaba `App.vue`: es el cambio mínimo necesario para que la ruta funcione.
- Sin tests propios de T001; corresponde al tester cubrirlo en su momento.
- El archivo ajeno sin trackear `docs/planes/006-integracion-final/logs/logs_implementador/001_arranque-local.md` se dejó intacto y fuera de los commits.
