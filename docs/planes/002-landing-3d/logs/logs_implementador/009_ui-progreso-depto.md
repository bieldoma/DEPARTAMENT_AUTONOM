# 009 — Interfaz: progreso por departamento y chat

- Plan: 002-landing-3d
- Tarea: T007
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

La interfaz consume el flujo real de T005/T006. `DepartmentProgress.vue` agrupa las tareas del proyecto por departamento y muestra estado, tarea en curso, último resultado, número de tareas y progreso en una barra; la etapa del flujo llega de los eventos `flow.*` por WebSocket y se pinta en catalán. `CeoChatView.vue` añade un formulario para lanzar `POST /api/encargos` con `{ prompt }`, muestra la respuesta del CEO y permite pedir un cambio sobre un proyecto concreto mediante un mensaje al CEO. `ProjectsView.vue` incorpora en el detalle tres pestañas accesibles (tareas, progreso por departamento y revisiones), con el listado de `GET /api/projects/:id/revisions`.

El store añade el estado en tiempo real (`flowStage`, `flowProjectId`, `ceoUpdate`, `encargoProjectId`, `revisions`), la acción `createEncargo`, `loadRevisions` y el envío del `projectId` en `sendMessage` para que el servicio de mensajes dispare la revisión. La capa `api.js` expone `createEncargo` y `listRevisions`; `labels.ca.js` añade etiquetas en catalán para los estados `doing`/`reabierta`, revisiones y etapas del flujo.

## Por qué

- El progreso se deriva de las tareas, no de un campo nuevo: los eventos `task.updated` ya llegan por WS y el backend recalcula `project.progress` en SQL, así que no se duplica lógica ni se amplía la API.
- La etapa visible se toma de `payload.stage` de los eventos `flow.*`; el backend no expone `getFlow()` por HTTP y el store ya recibe todos los eventos del bus a través de `useWebSocket`.
- El cambio se envía como mensaje `owner` con `projectId` explícito: `messages.service` solo dispara `requestChange` para mensajes del propietario y necesita saber el proyecto; el encargo inicial no genera revisión porque aún no existe la landing.
- Después del encargo se recargan proyectos, conversaciones y mensajes para que el proyecto nuevo, su conversación y el progreso aparezcan aunque el cliente se montara antes de crearlo.
- Se reutilizaron `formatPercent`, `formatDate`, `departmentName` y los estilos existentes; no se añadió Phaser, dependencias ni rutas nuevas.

## Archivos

- creado: src/client/components/projects/DepartmentProgress.vue
- modificado: src/client/services/api.js
- modificado: src/client/stores/agency.store.js
- modificado: src/client/utils/labels.ca.js
- modificado: src/client/views/CeoChatView.vue
- modificado: src/client/views/ProjectsView.vue
- leído: AGENTS.md, docs/informacion_proyecto/workflow.md, spec T007, plan.md, .opencode/agents/implementador.md, referencias de codigo-biel, vue3-pinia y git-flow-plan; módulos frontend, projects y realtime; código previo de proyectos, orquestación, mensajes, realtime y vistas/cliente
- creado: docs/planes/002-landing-3d/logs/logs_implementador/009_ui-progreso-depto.md

## Resultado

Criterio de aceptación cumplido: tras lanzar un encargo desde el chat, el store refleja por WS las etapas `flow.*` y los cambios de tarea, `ProjectsView` muestra el avance de cada departamento en tiempo real en su pestaña, y el chat permite pedir un cambio que el backend asigna a un departamento y lista entre las revisiones. Verificación: `node --check` en los tres JS tocados sin errores, `npm run build` correcto (29 módulos, sin errores de compilación de SFC) y revisión de `.vue`/`.js` sin arrows, spread, `forEach`, `find`, `require` ni ternarios nuevos (solo los `...` preexistentes en textos de `App.vue`). No se ejecutó Playwright: corresponde al tester (T008).

## Problemas y pendientes

- No se escriben tests: son de T008. Conviene comprobar con Playwright el flujo encargo → pestaña de progreso → cambio desde el chat y la aparición de la revisión.
- El departamento del cambio lo decide el CEO/runner del backend por palabras clave; la interfaz solo envía el texto y el proyecto, sin imponer departamento.
- Sin otros pendientes de este intento; el registro en módulos y memoria se hace al cierre del plan.
