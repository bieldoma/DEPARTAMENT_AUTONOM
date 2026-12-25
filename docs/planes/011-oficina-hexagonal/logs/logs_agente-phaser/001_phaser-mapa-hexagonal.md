# 001 — Mapa hexagonal isométrico con las 8 salas y el CEO

- Plan: 011-oficina-hexagonal
- Tarea: T005
- Agente: agente-phaser (deepseek-v4.1-flash high)
- Fecha: 2026-12-22
- Intento: 1 de 2

## Qué se hizo

- `config.js`: `GAME_CONFIG` pasa a mundo lógico `1280x960`; `OFFICE_COLORS.ember` para las brasas de la mesa de reuniones.
- `main.js`: `scale.mode = Phaser.Scale.RESIZE`, `autoCenter = Phaser.Scale.NO_CENTER`, sin `width`/`height` fijos; el canvas toma el tamaño del contenedor de `OfficeView.vue` (T003).
- `OfficeLayout.js`: `OFFICE_ROOMS` con centros de la spec (`meeting-room` en `640,480`; 6 departamentos en hexágono; `ceo-office` arriba), `width/height` de área útil `320x260`; `OFFICE_DESKS` con un puesto por sala y `hasChair: false` solo para `desk-ceo`; `getDeskSeatPosition(desk)` (posición delante de la mesa, silla o CEO); `MEETING_FURNITURE` con mesa redonda en el centro y 8 sillas en elipse (`getMeetingSeatPosition(index)` devuelve `chairs[index % 8]`).
- `AgentSprite.js`: `getRoomTextureKey` y `prepareRoomTexture(scene, path, roomHeight)` que reutilizan `buildSpriteCanvas` (chroma-key magenta + recorte + escalado a `roomHeight`, respaldo 380) y registran la textura `room:<ruta>`.
- `OfficeScene.js`:
  - Precarga `manifest.rooms` y `manifest.ceo` (ya no carga `manifest.tiles`).
  - Eliminados `FLOOR_ROOMS`, `WALL_ROOMS`, tiles, paredes y ventanas; `drawRooms()` dibuja las 8 imágenes centradas en su sala con `depth = room.y * 0.1` (las de abajo por encima de las de arriba; muebles y agentes usan su `y` real y quedan siempre por encima de las salas).
  - Etiquetas de sala en catalán encima de cada imagen (`depth` de sala + 0.5), con trazo oscuro y sin cuadrados de color.
  - Mobiliario: mesa + monitor + silla por departamento; en `ceo-office` mesa + monitor sin silla; mesa redonda tipo barbacoa dibujada con `Graphics` estático (aro de madera, parrilla oscura y brasas) y 8 sillas de reunión en círculo.
  - CEO: se detecta por `roomId === 'ceo-office'` aunque su `sprite` sea `null`; `spawnCeoAgentSprite` usa `manifest.ceo.down` (fijo `down`) en la posición delante de la mesa.
  - Animaciones: `registerJefeAnimation('ceo', 'mover', manifest.ceo.mover, grid)` registra `ceo-mover-down/left/right/up` con la rejilla 4×4 de `getAnimationGrid` para T006.
  - Cámara: `applyCameraFit()` con `zoom = min(width/1280, height/960)` y `centerOn(640, 480)`; listener `this.scale.on('resize', onScaleResize, this)` y `off` en `shutdown`.
  - Subagentes: el acotado de `getSubagentTarget` usa `room.x/y` como centro y `width/height` como área útil.

## Por qué

- `ceo-office` baja de `y: 150` a `y: 190` (+40, dentro del margen de ±40 de la spec): con `roomHeight: 380` la imagen centrada en 150 sobresale 40 px por arriba del mundo `0..960` y se recortaría, igual que su etiqueta. A 190 la sala queda en `y 0..380`, visible entera.
- Profundidad de salas escalada (`*0.1`, rango 0..96) para que las salas se ordenen entre sí por `y` sin tapar a agentes/muebles que usan su `y` real (el agente en una silla superior de la reunión tiene `y < 480`).
- La mesa redonda tipo barbacoa no tiene asset propio; se dibuja una sola vez con `Graphics` en vez de reutilizar `mesa-reuniones-v1` (rectangular) o crear assets fuera de `src/game`.
- El CEO conserva el comportamiento de sprites y la dirección fija `down`; el movimiento con `ceo-mover-*` y las etiquetas de agente quedan para T006.
- `manifest.tiles` deja de precargarse porque la escena ya no dibuja tilesets (los PNG se conservan).

## Archivos

- modificado: src/game/config.js
- modificado: src/game/main.js
- modificado: src/game/systems/OfficeLayout.js
- modificado: src/game/entities/AgentSprite.js
- modificado: src/game/scenes/OfficeScene.js
- leído: docs/planes/011-oficina-hexagonal/specs/005_phaser-mapa-hexagonal.md
- leído: docs/planes/011-oficina-hexagonal/plan.md
- leído: docs/informacion_proyecto/convenciones.md
- leído: docs/informacion_proyecto/workflow.md
- leído: public/assets/office-manifest.json
- leído: src/client/views/OfficeView.vue
- leído: src/server/modules/office/office.service.js
- leído: tests/e2e/office.spec.js, tests/e2e/office-anim.spec.js
- leído: referencias de skills phaser3, spritesheets-animaciones y codigo-biel

## Resultado

Criterio de aceptación: cumplido — las 8 salas isométricas se colocan en hexágono con la reunión en el centro y el despacho del CEO arriba; 1 mesa y 1 silla por departamento, mesa redonda con 8 sillas en la reunión y CEO sin silla delante de su mesa; etiquetas en catalán; canvas a pantalla completa con `Scale.RESIZE` y cámara que ajusta/centra el mundo 1280×960 al redimensionar (listener limpiado en `shutdown`). No se ha verificado en navegador (ver pendientes).

## Problemas y pendientes

- No he ejecutado `node --check`, `npm run build` ni test alguno: este subagente no dispone de herramienta de shell en la sesión; validación y Playwright son del tester (T007).
- Riesgos visuales a revisar en captura: `ceo-office` (y=190) y `meeting-room` (y=480) comparten una zona central de ~80×90 px; por profundidad la reunión tapa la punta inferior del despacho (la spec marca la reunión por encima por su `y`). Las etiquetas se superponen a la punta superior de cada imagen para no salir del mundo.
- Tests existentes que T007 debe ajustar al nuevo mapa: `office.spec.js` (ancho de canvas 960 y coordenadas de jefes), `office-anim.spec.js` (versión de manifiesto 3, tilesets precargados y posición del subagente) y `mvp.spec.js` si usa coordenadas de `OfficeLayout`.
- Para T006: `manifest.ceo.{up,left,right}` quedan precargados sin procesar y `ceo-mover-<direccion>` ya está registrada; el CEO aún no tiene `jefeKey` ni usa las animaciones al moverse.
- Sin commit (lo gestiona el implementador); hashes no disponibles.
