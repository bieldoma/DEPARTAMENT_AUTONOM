# 004 — Ficha de agente

- Plan: 003-oficina-base
- Tarea: T007
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Creé `AgentDetailView.vue` con los doce campos de la ficha en catalán y amplié `office.store.js` con `detail`, `detailsLoading`, `detailsError` y `loadAgentDetails(id)`. `selectAgent(id)` sigue guardando el agente seleccionado y además carga su ficha. Al recibir `onAgentSelected` de Phaser, `OfficeView` navega a `/agent`; desde `AgentsView` cada agente tiene un botón «Veure la fitxa» que hace lo mismo. `App.vue` y el router conocen la nueva vista. `agent.updated` actualiza también el estado de la ficha abierta.

No creé `AgentCard.vue` ni `AgentDetailPanel.vue`: la estructura prevista en `estructura-sprint-3.md` los lista, pero la ficha funciona con una sola vista y reutilizar componentes habría añadido archivos sin cambiar el resultado.

Datos por campo (todos de endpoints ya existentes, sin backend nuevo):

| Campo | Origen |
| --- | --- |
| Nombre e identidad, departamento, especialidad, responsabilidades, estado actual | `GET /api/agents/:id` |
| Proyecto | `GET /api/projects` + `GET /api/projects/:id/tasks` (ya agregados en `agency.store.js`) |
| Tarea en curso, resultados y progreso | las mismas tareas (`assigneeId` / trazas `executedBy`, `requestedBy`, `validatedBy`) |
| Último mensaje y comunicaciones | eventos `message.created` de `GET /api/activity` (`payload.senderId`) |
| Historial de trabajo | `GET /api/activity` filtrado por `agentId` y por las trazas del payload |

Añadí `api.getAgent` a `services/api.js` para `/api/agents/:id`.

## Por qué

- El store de agencia ya trae proyectos, tareas y actividad reales de la API al arrancar: derivar la ficha de esos datos evita reconsultar todas las tareas por proyecto en cada selección y mantiene un solo conjunto de datos.
- Los eventos guardan trazas por nombre de agente (`requestedBy`, `executedBy`, `validatedBy`) y los mensajes por `senderId`: la comparación acepta ambos para no perder history ni comunicaciones por diferencias de tipo entre BIGINT y texto.
- La ficha es una ruta propia porque la spec pide `AgentDetailView.vue`; el router del proyecto no admite parámetros, así que el id vive en `office.store.js` (`selectedAgentId`) y la ruta es `/agent`.
- El enlace desde `AgentsView` y el botón de retorno permiten llegar y salir sin depender de la oficina.

Fuera de la lista de archivos de la spec, y necesarios: `src/client/router/index.js` (ruta `/agent`), `src/client/App.vue` (montaje de la vista), `src/client/views/AgentsView.vue` (botón de apertura), `src/client/views/OfficeView.vue` (navegación al seleccionar) y `src/client/services/api.js` (`getAgent`). No se tocó backend ni `src/game/`.

## Archivos

- creado: `src/client/views/AgentDetailView.vue`
- creado: este log
- modificado: `src/client/stores/office.store.js`
- modificado: `src/client/views/AgentsView.vue`
- modificado: `src/client/views/OfficeView.vue`
- modificado: `src/client/App.vue`
- modificado: `src/client/router/index.js`
- modificado: `src/client/services/api.js`
- modificado: `docs/planes/003-oficina-base/plan.md` (estado de T006/T007, cambio del orquestador)
- leído: `docs/planes/003-oficina-base/specs/007_ficha-agente.md`, `AGENTS.md`, `docs/informacion_proyecto/modulos/frontend.md`, `office.md`, `agents.md`, `estructura-sprint-3.md`, `src/server/modules/{agents,projects,messages}` (routes, services y modelos), `src/client/stores/agency.store.js`, `views/ProjectsView.vue`, `utils/labels.ca.js`, `utils/format.js`
- consultado: `vue3-pinia` (componentes-vue, stores-servicios), `codigo-biel` (modulos-imports, bucles-funciones, prohibiciones-ejemplos)

## Resultado

Criterio de aceptación: **cumplido en código y build**. Al seleccionar un jefe en la oficina (o en la lista) se abre la ficha con nombre e identidad, departamento, especialidad, responsabilidades, estado, proyecto, tarea en curso, progreso, último mensaje, historial, resultados y comunicaciones. No se verificó visualmente en navegador: Playwright MCP es del tester (T008).

Primer `npm run build` falló por un apóstrofo sin escapar en `title: 'Fitxa de l'agent'` del router; corregido con dobles comillas. Segundo `npm run build`: correcto (44 módulos transformados), con el aviso ya conocido de chunk >500 kB por Phaser. Comprobación adicional del store con `fetch` y stores simulados: departamento, proyecto, tarea en curso, progreso 50 %, último mensaje, comunicación, historial y resultado derivados correctamente; sin escribir tests ni dejar archivos temporales en el repo.

## Problemas y pendientes

- Sin datos reales en PostgreSQL todavía no se ha validado el render de la ficha en navegador; T008 debe cubrirlo.
- Si un agente no tiene tareas asignadas ni trazas, los campos de proyecto/tarea/resultados muestran el estado vacío en catalán, no datos inventados.
- Los eventos de `activity` se limitan a los últimos 50: el historial y las comunicaciones pueden quedar incompletos en agencias muy activas.
- No se crearon `AgentCard.vue` ni `AgentDetailPanel.vue`; si T008 o el revisor los exigen como estructura, se pueden extraer desde la vista sin cambiar datos.
