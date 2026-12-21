# 002 — Subagentes en la oficina (Phaser)

- Plan: 005-recursos-animaciones
- Tarea: T005
- Agente: agente-phaser (deepseek-v4.1-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Implementados los pasos 2, 3 y 4 de la spec 005_subagentes-oficina.md en src/game/:

- Bridge.js copia `subagents` del estado de la oficina y aplica `agent.updated` también a los subagentes (actualiza el existente y añade uno nuevo si el payload trae `type: 'subagent'` y `roomId` o `department`/`departmentName`).
- OfficeScene.js sincroniza los sprites de subagentes desde `state.subagents`, saltándose en `state.agents` los ids que sean subagentes para no duplicarlos; los coloca en huecos alrededor de la mesa de su departamento (o en la silla de reunión si `status === 'in_meeting'`) y los retira destruyendo el sprite cuando ya no están en el estado.
- El subagente usa las animaciones/sprite de reposo del jefe de su departamento mediante `jefeKey` añadido a cada sala de departamento en OfficeLayout.js, y es seleccionable con el mismo `createAgentSprite` + `bridge.selectAgent` que los jefes.

## Por qué

Los subagentes no tienen puesto ni sprite propio en el contrato de `/api/office/state` (`position` y `sprite` son null), así que la posición se calcula en Phaser a partir de la mesa del departamento y la apariencia se toma del jefe del departamento. El estado `agents` sigue incluyendo subagentes con `sprite: null`, por lo que se filtran por id contra `state.subagents` antes de crear sprites de jefe. `removeMissingAgentSprites` es necesario porque antes la escena nunca retiraba sprites.

## Archivos

- modificado: src/game/systems/OfficeLayout.js
- modificado: src/game/systems/Bridge.js
- modificado: src/game/scenes/OfficeScene.js
- leído: docs/planes/005-recursos-animaciones/specs/005_subagentes-oficina.md
- leído: docs/informacion_proyecto/convenciones.md
- leído: .opencode/skills/phaser3/references/escenas-input.md
- leído: .opencode/skills/phaser3/references/render-rendimiento.md
- leído: .opencode/skills/codigo-biel/references/modulos-imports.md
- leído: .opencode/skills/codigo-biel/references/bucles-funciones.md
- leído: .opencode/skills/codigo-biel/references/prohibiciones-ejemplos.md
- leído: src/game/scenes/OfficeScene.js
- leído: src/game/entities/AgentSprite.js
- leído: src/game/systems/AnimationMap.js
- leído: src/game/systems/Bridge.js
- leído: src/game/systems/OfficeLayout.js
- leído: src/game/utils/assets.js
- leído: src/game/config.js
- leído: src/game/main.js
- leído: src/game/scenes/BootScene.js
- leído: public/assets/office-manifest.json
- leído: src/server/modules/office/office.service.js
- leído: src/server/modules/office/office.repository.js
- leído: src/server/modules/agents/agents.service.js
- leído: src/server/modules/agents/utils/agent.mapper.js
- leído: src/server/modules/meetings/meetings.service.js
- leído: src/server/modules/projects/projects.service.js
- leído: src/server/modules/projects/task.model.js
- leído: src/client/stores/office.store.js
- leído: src/client/views/OfficeView.vue
- leído: tests/e2e/office.spec.js
- leído: docs/planes/005-recursos-animaciones/specs/006_tests-sprint-5.md
- leído: docs/planes/005-recursos-animaciones/logs/logs_implementador/002_subagentes-backend.md

## Resultado

Criterio de aceptación: no cumplido de extremo a extremo — motivo: la parte Phaser está implementada (si recibe `subagents` y un `agent.updated` con `type: 'subagent'` y departamento, crea el sprite en el departamento, lo actualiza y lo elimina al desaparecer de `state.subagents`), pero el cliente Vue actual nunca hace llegar `subagents` a Phaser (`office.store.js` no guarda ni devuelve `state.subagents`) y no hay evento WS fiable de alta/baja de subagente. No ejecutados tests ni `node --check` (no corresponde a agente-phaser).

## Problemas y pendientes

- LIMITACIÓN CLIENTE (fuera de src/game/): `src/client/stores/office.store.js` descarta `state.subagents` en `loadState()` y devuelve solo `{ rooms, desks, agents }`; `OfficeView.vue` reenvía ese objeto a `sendOfficeState`. Hace falta guardar `subagents` y devolverlo en `loadState()` (con eso ya llegan al estado inicial de Phaser, que ya lo soporta).
- LIMITACIÓN WS (fuera de src/game/): no existe evento de alta/baja de subagente. `agent.updated` de `agents.service.changeStatus` trae `type`, `departmentName`, `status` (suficiente para crear/actualizar si llega con `type: 'subagent'`, resuelto el departamento por nombre contra `state.rooms`), pero no sabe si tiene tarea activa; el de `meetings.service` trae solo `{ id, status }`; `task.updated` trae `assigneeId` y `status` pero no si el agente es subagente ni si le quedan otras tareas. Nada avisa cuando se asigna/cierra la tarea del subagente. Opciones: (a) que el cliente recargue `/api/office/state` y lo reenvíe al recibir `task.updated`/`agent.updated` (sin tocar backend), o (b) que el backend emita `subagent.updated` con `{ id, name, department, roomId, status, active }` y `subagent.removed` con `{ id }`. Mientras no exista, el alta/baja en tiempo real sin recargar no funciona aunque Phaser ya procesa ambos caminos.
- Para retirar al terminar, Phaser depende de que el subagente desaparezca de `state.subagents` (nuevo `office:state`) o de un evento `subagent.removed` que Bridge debería mapear; no soportado todavía porque no hay evento.
