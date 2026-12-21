# 007 — T005: parte Phaser recibida, bloqueo de wiring en cliente

- Plan: 005-recursos-animaciones
- Tarea: T005
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

- Recibido el resultado de `agente-phaser` para los pasos 2–4 de `specs/005_subagentes-oficina.md` y guardado su log en `logs/logs_agente-phaser/002_subagentes-oficina.md`.
- Revisados los puntos que bloquean el criterio de extremo a extremo: `src/client/stores/office.store.js`, `src/client/views/OfficeView.vue`, `src/game/systems/Bridge.js`, `src/game/main.js`, `src/server/modules/office/office.service.js`, `src/server/modules/projects/projects.service.js`, `src/server/modules/agents/agents.service.js`, `src/server/realtime/ws.js` y la spec T006.
- Decidido el camino mínimo para cerrar T005: el cliente conserva `subagents` y, al recibir `task.updated` (o `agent.updated` de un subagente), recarga `/api/office/state` y lo reenvía a Phaser. Así el alta/baja de subagentes sigue la verdad de la API sin tocar backend ni añadir eventos WS nuevos.
- Delegado el wiring de cliente al `implementador` como continuación de T005.

## Por qué

- Phaser ya soporta `state.subagents` y `agent.updated` con `type: 'subagent'`, y `OfficeScene` destruye los sprites que ya no están en el estado.
- `office.store.loadState()` descarta `state.subagents` y devuelve solo `{ rooms, desks, agents }`, así que Phaser nunca los recibe.
- No existe evento WS fiable de alta/baja de subagente; `task.updated` (proyectos) y `agent.updated` (agentes) sí llegan por WS, y la consulta a `/api/office/state` es la fuente de verdad de quién está activo.

## Archivos

- creado: docs/planes/005-recursos-animaciones/logs/logs_agente-phaser/002_subagentes-oficina.md
- leído: docs/planes/005-recursos-animaciones/specs/005_subagentes-oficina.md
- leído: docs/planes/005-recursos-animaciones/specs/006_tests-sprint-5.md
- leído: src/client/stores/office.store.js
- leído: src/client/views/OfficeView.vue
- leído: src/game/systems/Bridge.js
- leído: src/game/main.js
- leído: src/server/modules/office/office.service.js
- leído: src/server/modules/office/office.repository.js
- leído: src/server/modules/projects/projects.service.js
- leído: src/server/modules/projects/task.model.js
- leído: src/server/modules/agents/agents.service.js
- leído: src/server/realtime/ws.js

## Resultado

Criterio de aceptación: no cumplido todavía — la parte Phaser y el backend están hechos, pero el cliente no pasa `subagents` a Phaser ni refresca el estado al asignar/cerrar tareas. T005 sigue `en curso`.

## Problemas y pendientes

- El implementador debe modificar `src/client/stores/office.store.js` y `src/client/views/OfficeView.vue`, escribir `logs_implementador/003_subagentes-cliente.md`, y commitear/pushear también los cambios de `src/game/` de T005 y el log de `agente-phaser`.
- Después: verificar T005, marcarla `hecha`, escribir log 008 y pasar a T006 (tester) y T007 (revisor).
