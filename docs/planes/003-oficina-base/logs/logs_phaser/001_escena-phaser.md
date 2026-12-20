# 001 — Escena Phaser: mapa y salas

- Plan: 003-oficina-base
- Tarea: T004
- Agente: agente-phaser (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Creé los 7 archivos de `src/game/` de la spec: `main.js` con `createOfficeGame(parentId)` (instancia `Phaser.Game` con parent `office-canvas`, `pixelArt`, `roundPixels` y `Scale.FIT`/`CENTER_BOTH`), `config.js`, `BootScene.js`, `OfficeScene.js`, `Bridge.js`, `OfficeLayout.js` y `utils/assets.js`. La escena dibuja estáticamente las 8 zonas (despacho del CEO, 6 departamentos y sala de reuniones) con rectángulos y etiqueta, 7 puestos (mesa, monitor, silla) y mesa de reuniones con 6 sillas. El Bridge guarda el estado `{ rooms, desks, agents }` de `/api/office/state`, aplica eventos `{ type: 'agent.updated', payload }`, expone `onAgentSelected` y `selectAgent`, y se limpia en `shutdown`. `main.js` expone también `sendOfficeState`, `sendOfficeEvent`, `onAgentSelected` y `destroyOfficeGame` como contrato para `Office.vue` (T006) sin que Vue importe Phaser.

## Por qué

- Mapa estático en `OfficeLayout.js` con ids de sala iguales a los de T003 (`ceo-office`, `meeting-room`, `department-1`…`department-6`); la escena no hace fetch ni WebSocket (lo prohíbe la skill de escenas): el estado y los eventos los envía Vue ya procesados.
- `sendOfficeState` guarda el estado en `game.registry` además de emitirlo, para que no se pierda si Vue lo recibe antes de que `create()` cree el Bridge.
- `utils/assets.js` solo deja los metadatos del manifiesto de T002 (frame 256×256, 4 direcciones, 4 frames, `IDLE_FRAMES`); T004 no carga sprites ni los necesita.
- Etiquetas en catalán (convención de interfaz); sin animaciones, tweens ni `update()`.
- Se descartaron tiles y sprites: no hay tileset y los jefes son T005.

## Archivos

- creado: `src/game/config.js`
- creado: `src/game/main.js`
- creado: `src/game/scenes/BootScene.js`
- creado: `src/game/scenes/OfficeScene.js`
- creado: `src/game/systems/Bridge.js`
- creado: `src/game/systems/OfficeLayout.js`
- creado: `src/game/utils/assets.js`
- log guardado por el orquestador (el agente-phaser solo tiene permiso de edición en `src/game/**`)
- leído: `docs/planes/003-oficina-base/specs/004_escena-phaser.md`, `AGENTS.md`, `docs/informacion_proyecto/modulos/office.md`, `docs/informacion_proyecto/estructura-sprint-3.md`, `docs/informacion_proyecto/convenciones.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/stack.md`, `docs/planes/003-oficina-base/plan.md`, `public/assets/office-manifest.json`, `src/server/modules/office/*`, `src/server/modules/agents/agents.service.js`, `src/server/realtime/ws.js`, `package.json`, `vite.config.js`, `src/client/services/ws.js`, `src/client/services/api.js`, `src/client/utils/labels.ca.js`, logs de T002/T003 y skills `phaser3`, `codigo-biel`

## Resultado

Criterio de aceptación: **cumplido en código** (la escena arranca en `office` y dibuja las 8 zonas: despacho del CEO, 6 departamentos y sala de reuniones), **no verificado en ejecución** por no tener shell/tests en este rol.

## Problemas y pendientes

- `package.json` no incluye `phaser` (ni está en `node_modules`; el stack fija 3.90.x): sin añadirlo e instalarlo, Vite no resuelve `import Phaser from 'phaser'` y la escena no carga. Queda fuera de `src/game/`; lo debe hacer el implementador (T006).
- `vite.config.js` tiene `root: 'src/client'` sin `publicDir`, así que `public/assets/` no se sirve en dev ni se copia al build; hace falta `publicDir: '../../public'` antes de T005/T006 (T006).
- T006 debe montar un `<div id="office-canvas">` con tamaño, llamar a `createOfficeGame('office-canvas')`, enviar estado con `sendOfficeState` y eventos WS con `sendOfficeEvent`, y destruir con `destroyOfficeGame` en `onBeforeUnmount`.
- T005: colocar los 6 jefes usando `OFFICE_DESKS`/`OFFICE_ROOMS` de `OfficeLayout.js` y `bridge.selectAgent(agentId)` en el `pointerdown`; los eventos `OFFICE_EVENTS` viven en `Bridge.js` porque `src/shared/` aún no existe.
- `AgentSprite.js` no se creó: es de T005 según la estructura.
