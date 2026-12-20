# 003 — Vista oficina en Vue y alternancia

- Plan: 003-oficina-base
- Tarea: T006
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Creé `OfficeView.vue` con el contenedor `#office-canvas`: al montar crea el juego con `createOfficeGame('office-canvas')`, envía el estado inicial de `GET /api/office/state` con `sendOfficeState`, reenvía cada evento WS con `sendOfficeEvent` y registra `onAgentSelected` para guardar el agente en el store; al desmontar cancela las suscripciones y llama a `destroyOfficeGame(game)`. No hay lógica Phaser dentro del componente: solo importa las funciones del contrato de `src/game/main.js`.

Creé el store Pinia `office.store.js` con `rooms`, `desks`, `agents`, `selectedAgentId`, `loading` y `error`, la acción `loadState()` (por `api.getOfficeState`), `selectAgent(agentId)`, `handleEvent(message)` que actualiza `agent.updated` sobre el estado y distribuye el evento a los suscriptores de la vista, y `onEvent(listener)` con su `unsubscribe`.

En `App.vue` añadí el enlace «Oficina» en catalán y el branch `OfficeView` junto a las vistas de gestión. Añadí la ruta `/office` al router. El composable WS existente publica ahora cada mensaje también en el store de la oficina, manteniendo una sola conexión por pestaña.

Prerrequisitos: `phaser: ^3.90.0` en `dependencies` (instalado con `npm install "phaser@^3.90.0"`, `package-lock.json` actualizado) y `publicDir: '../../public'` en `vite.config.js` para que Vite sirva y copie `public/assets/`.

## Por qué

- `src/game/main.js` ya expone el contrato (`createOfficeGame`, `destroyOfficeGame`, `sendOfficeState`, `sendOfficeEvent`, `onAgentSelected`): la vista solo lo usa, sin importar Phaser ni duplicar el puente.
- En lugar de abrir un segundo WebSocket en la oficina (prohibido por el diseño del cliente), `useWebSocket.js` reenvía el mismo mensaje al store de oficina y este lo distribuye a la vista con `onEvent`; así `agent.updated` llega a la escena y al store de agencia sin dos sockets.
- La api.js centraliza `fetch` y los errores en catalán, y los stores del proyecto consumen el objeto `api`: `getOfficeState()` sigue ese patrón en vez de hacer `fetch` desde el componente.
- El router propio del proyecto no tiene vue-router: añadir `/office` a `routes` era necesario para que `navAria`, `getTitle` y el `v-if` de `App.vue` reconozcan la vista.
- Sin `publicDir`, Vite buscaría `src/client/public` (inexistente) y los sprites de T002 no llegarían a `dist/client`.

Fuera de la lista de archivos de la spec, pero imprescindibles y justificados arriba: `src/client/router/index.js`, `src/client/composables/useWebSocket.js` y `src/client/services/api.js`. `package-lock.json` cambia como consecuencia de la instalación de phaser. No se tocó backend ni `src/game/`.

## Archivos

- creado: `src/client/views/OfficeView.vue`
- creado: `src/client/stores/office.store.js`
- modificado: `src/client/App.vue`
- modificado: `src/client/router/index.js`
- modificado: `src/client/composables/useWebSocket.js`
- modificado: `src/client/services/api.js`
- modificado: `package.json` (phaser `^3.90.0`)
- modificado: `package-lock.json` (instalación de phaser)
- modificado: `vite.config.js` (`publicDir`)
- leído: `docs/planes/003-oficina-base/specs/006_vista-oficina.md`, `AGENTS.md`, `docs/informacion_proyecto/modulos/frontend.md`, `office.md`, `stack.md`, `src/client/App.vue`, `router/index.js`, `services/api.js`, `services/ws.js`, `composables/useWebSocket.js`, `stores/agency.store.js`, `src/game/main.js`, `src/game/config.js`, `src/game/systems/Bridge.js`, `package.json`, `vite.config.js`
- consultado: `vue3-pinia` (componentes-vue, stores-servicios), `codigo-biel` (modulos-imports, bucles-funciones, prohibiciones-ejemplos), `git-flow-plan` (ramas-commits, merge-ci)

## Resultado

Criterio de aceptación: **cumplido en código y build**. El enlace «Oficina» lleva a `/office`, donde `OfficeView` monta `#office-canvas` y arranca el juego Phaser; el enlace a las vistas de gestión sigue funcionando y desmonta el juego. No se verificó en navegador: Playwright MCP es del tester (T008).

Verificación: `npm install "phaser@^3.90.0"` añadió 2 paquetes y terminó con 0 vulnerabilidades. `npm run build` terminó correctamente (43 módulos transformados, `dist/client/index.html` y bundle generados) con un aviso no bloqueante de chunk >500 kB por incluir Phaser. Los 6 PNG y `office-manifest.json` aparecen copiados en `dist/client/assets/`. Búsqueda de sintaxis prohibida en `src/client`: solo dos coincidencias de `...` en textos «Carregant...», ninguna en código.

## Problemas y pendientes

- El bundle supera 500 kB al incluir Phaser estáticamente; se puede diferir con `import()` en una mejora futura, fuera del alcance de T006.
- T007 debe mostrar la ficha del agente seleccionado: el store ya expone `selectedAgentId`, pero aún no hay vista de detalle.
- Sin verificación visual en navegador ni tests (T008 los cubre). Los sprites siguen con las limitaciones de T001 (magenta sin alfa, direcciones mezcladas, idle estático), documentadas en el manifiesto.
