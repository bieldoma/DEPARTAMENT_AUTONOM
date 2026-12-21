# 006 — Imagen fija por dirección por jefe (manifiesto v2)

- Plan: ajuste directo oficina (sprites por dirección)
- Tarea: Phaser con imagen fija por dirección
- Agente: agente-phaser (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

- `utils/assets.js`: eliminadas las constantes del enfoque 4×4 (`SPRITE_FRAME_WIDTH/HEIGHT`, `SPRITE_FRAMES_PER_DIRECTION`, `IDLE_FRAMES`). Ahora expone `ASSETS_MANIFEST_PATH`, `DEFAULT_SPRITE_HEIGHT = 56`, `DEFAULT_SPRITE_DIRECTION = 'down'`, `getDefaultDirection(manifest)` y `getDirectionSpritePath(manifest, spritePath, direction)` (cambia el sufijo `-down.png` por `-<dir>.png`).
- `scenes/OfficeScene.js`: `preload` precarga las 6 imágenes de la dirección por defecto desde `manifest.agents`; `spawnAgentSprite` usa `agent.direction` si existe (respaldo `defaultDirection`), resuelve la ruta con `getDirectionSpritePath`, encola carga bajo demanda de otras direcciones (`queueSpriteLoad`/`loadNextSprite`/`onSpriteLoadComplete` con `this.load.image` + `this.load.start`) y crea el sprite con la textura procesada. Eliminados `buildAgentSheets`, `sheetsByPath` y toda referencia a hojas/frames. Se mantiene `bridge.selectAgent`, `roomId`/`room` → `OFFICE_DESKS`, posición en la silla, aviso si el manifiesto v2 no carga y limpieza en `shutdown`.
- `entities/AgentSprite.js`: reescrito para imagen única. `buildSpriteCanvas` hace chroma-key del magenta (tolerancia 36), calcula la caja de píxeles opacos (personaje) y escala con vecino más cercano a `characterHeight` (56 px, respaldo `DEFAULT_SPRITE_HEIGHT`). `prepareAgentSprite` registra la textura con `scene.textures.addCanvas('agent-sprite:' + ruta, canvas)`, elimina la cruda y avisa con `console.warn` si falta el PNG, está vacío o no queda personaje. `createAgentSprite` crea un sprite fijo con `origin(0.5, 1)`, `depth = round(y)`, cursor de mano y `pointerdown` → `onSelect(agentId)`. Eliminados `buildCellCanvas`, `buildIdleCanvas`, `findLongestRun`, `registerIdleAnimation`, `generateFrameNumbers`, frames y animaciones.
- `scenes/BootScene.js`: solo comentario actualizado (sigue cargando el manifiesto y pasándolo a `OfficeScene`).

## Por qué

- El usuario reportó que la oficina «se ve como un gif raro» por los 4 frames casi idénticos de la hoja 4×4. El nuevo diseño (una imagen fija por dirección) elimina frames y animación: cada jefe muestra una textura estática.
- Se precargan solo las 6 imágenes `down` porque 24 PNG de 1024² pesarían demasiado en memoria; las otras direcciones se cargan bajo demanda solo si el estado trae `agent.direction`.
- Se reutiliza el chroma-key magenta existente (tolerancia 36, comentario `shortcut` de halo conservado) pero sin detección de cuadrados/celdas ni calles: el fondo v2 es magenta plano y el recorte es la caja de píxeles opacos.
- `main.js` y `Bridge.js` no cambian: la API de `src/game/main.js` hacia Vue y el evento `OFFICE_EVENTS.agentSelected` quedan igual.

## Archivos

- reescrito: `src/game/entities/AgentSprite.js`
- reescrito: `src/game/scenes/OfficeScene.js`
- reescrito: `src/game/utils/assets.js`
- modificado: `src/game/scenes/BootScene.js` (comentario)
- log guardado por el orquestador (agente-phaser solo escribe en `src/game/`)
- leído: `public/assets/office-manifest.json` (v2), `src/server/modules/office/office.service.js`, `src/game/main.js`, `src/game/systems/Bridge.js`, `src/game/systems/OfficeLayout.js`, `src/game/config.js`, `src/game/entities/AgentSprite.js`, `src/game/scenes/OfficeScene.js`, `src/game/scenes/BootScene.js`, `src/game/utils/assets.js`

## Resultado

Código migrado al manifiesto v2: 6 imágenes fijas (dirección `down` por defecto) procesadas con chroma-key, recorte al personaje y escala a 56 px de alto (ancho proporcional, ~30 × 56 px esperado para un personaje ~100 × 185 px en el PNG de 1024²). Sin animación idle, sin hoja 4×4, sin parpadeo. Selección por `pointerdown` intacta. No verificado en navegador (sin shell/Playwright en este rol).

## Problemas y pendientes

- Las 24 imágenes de `public/assets/sprites/agents/<agente>/` aún no están en disco (solo existen las antiguas `public/assets/sprites/heads/`): hasta que agente-comfy las genere y se copien, `console.warn` avisará de PNG no cargado y no aparecerán los jefes. No se tocó `public/assets/`.
- El tester debe verificar en `http://localhost:5173/office` (recarga dura si hay caché vieja): 6 jefes estáticos en sus sillas, ~30 × 56 px, sin parpadeo, clic abre la ficha correcta y consola sin avisos «no se pudo procesar».
- No se procesaron las direcciones `left/right/up` en ejecución porque el backend no envía `direction`; la carga bajo demanda está implementada por si llega.
- Riesgo: el recorte asume fondo magenta plano en toda la imagen y que el personaje no tiene píxeles de ese color; caja inflada si el fondo tiene ruido magenta no uniforme (mitigable subiendo la tolerancia tras la prueba del tester).
