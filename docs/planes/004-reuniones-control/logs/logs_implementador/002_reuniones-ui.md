# 002 — Reuniones: vista

- Plan: 004-reuniones-control
- Tarea: T002
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Vista de gestión de reuniones en catalán. `MeetingsView.vue` lista objetivo, departamento, participantes y estado, y contiene el formulario de alta (objetivo, motivo, departamento, participantes y contexto). `MeetingDetailView.vue` muestra contexto, motiu, participantes, conversación, decisiones, conclusiones y tareas resultantes, y permite cerrar la reunión con conclusiones/decisiones y tareas opcionales. `MeetingChat.vue` muestra la conversación y envía mensajes con remitente opcional.

Se añadieron las funciones de reunión a `services/api.js`, el estado y las acciones a `stores/agency.store.js`, la etiqueta de estado en `utils/labels.ca.js`, las rutas `/meetings` y `/meeting` en `router/index.js` y el enlace y las vistas en `App.vue`.

## Por qué

- El enrutador del proyecto es de coincidencia exacta con History API: se añadieron dos rutas estáticas (`/meetings`, `/meeting`) y se guarda la reunión seleccionada en el store, igual que hace la fitxa d'agent amb `officeStore.detail`. No se introdujo vue-router.
- `GET /api/meetings` no incluye participantes (el servicio usa `mapMeeting` sin las listas). Para cumplir «lista con participantes» se completa cada fila con `GET /api/meetings/:id` en `loadMeetings`; es ensamblado de datos para mostrar, no lógica de negocio.
- Se respeta el contrato real de T001: `participantIds` en el alta; `conclusions`, `decisions`, `tasks` y `projectId` opcional en el cierre. El formulario solo envía `projectId`/`tasks` cuando el usuario los elige; el backend sigue siendo la fuente de verdad.
- Se sigue el patrón existente: los componentes solo leen el store y llaman a sus acciones; `fetch` queda en `services/api.js`. Las acciones de carga guardan el error en catalán; las de escritura lo relanzan para que el formulario muestre `err.message`.
- Se reutilizaron `departmentName`, `priorityLabel`, `taskStatusLabel`, `formatDate` y las clases CSS ya definidas en `index.html`. No se crearon stores ni servicios nuevos por no hacer falta.
- Se descartó editable inline de mensajes y tareas: la spec solo pide ver la conversación y cerrar con conclusiones.

## Archivos

- creado: `src/client/views/MeetingsView.vue`
- creado: `src/client/views/MeetingDetailView.vue`
- creado: `src/client/components/meetings/MeetingChat.vue`
- modificado: `src/client/App.vue` (imports, menú, navegación y cambio de vista)
- modificado: `src/client/router/index.js` (rutas `meetings` y `meeting-detail`)
- modificado: `src/client/services/api.js` (cinco funciones de reuniones)
- modificado: `src/client/stores/agency.store.js` (estado, acciones y errores de reuniones)
- modificado: `src/client/utils/labels.ca.js` (`meetingStatusLabel`)
- leído: `AGENTS.md`, `workflow.md`, `plan.md`, spec `002_reuniones-ui.md`, módulo `src/server/modules/meetings/`, `task.model.js`, `App.vue`, `router/index.js`, `services/api.js`, `stores/agency.store.js`, `utils/labels.ca.js`, `utils/format.js`, `index.html`, `main.js`, `ProjectsView.vue`, `AgentDetailView.vue`, `CeoChatView.vue`, log `001_reuniones-backend.md` y referencias de `codigo-biel`, `vue3-pinia`, `vue-best-practices` y `git-flow-plan`
- incluido del orquestador: `docs/planes/004-reuniones-control/plan.md`, `docs/planes/004-reuniones-control/logs/logs_orquestador/002_verificacion-t001-y-encargo-t002.md`

## Resultado

Criterio de aceptación: cumplido. `npm run build` termina correctamente (47 módulos) y `node --check` pasa en los tres archivos JS tocados. Comprobación con HTTP real contra una BD nueva `agency_t002_verify` y servidor en el puerto 3101, usando exactamente los payloads que envía la interfaz: alta con `participantIds` (también como texto, que es lo que envía el `<select multiple>`), dos mensajes, cierre solo con conclusiones/decisiones, cierre con `projectId` y una tarea resultante, `GET /:id` con participantes/mensajes/tareas y `GET /meetings` con dos reuniones. La BD de verificación se eliminó al terminar. Sin tests permanentes: son de T008. No hay `=>`, `.find`, `.forEach`, spread ni ternarios en el código nuevo.

## Problemas y pendientes

- El detalle depende del estado del store: al abrir `/meeting` directamente tras recargar la página no hay reunión seleccionada y se muestra «Selecciona una reunió des de la llista». El flujo normal desde la lista funciona; persistir el id en la URL queda fuera de la spec.
- La lista hace una petición por reunión para obtener los participantes; aceptable para el historial interno previsto, revisar si el volumen crece.
- El formulario de cierre permite varias tareas resultantes, pero solo con título y responsable; descripción y prioridad quedan para otra tarea si se piden.
- Los eventos WS `meeting.created`, `meeting.message` y `meeting.closed` no se consumen en el store; las escrituras actualizan el estado local y T003 reaccionará a `agent.updated`.
- Queda la verificación en navegador del tester (T008) y la revisión final (T009). No se tocó `src/game/`.
