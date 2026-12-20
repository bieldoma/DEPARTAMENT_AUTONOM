# 002 — 6 jefes en reposo y selección

- Plan: 003-oficina-base
- Tarea: T005
- Agente: agente-phaser (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

- `BootScene.js` carga `/assets/office-manifest.json` con `this.load.json` y pasa el manifiesto a `OfficeScene` con `scene.start(office, { manifest })`.
- `OfficeScene.preload` carga los 6 PNG del manifiesto con `load.image` (clave = ruta del sprite).
- Nuevo `entities/AgentSprite.js`: `prepareAgentSheet` recorta la fila frontal (fila 0, columnas de `animations.idle.frames`), hace chroma-key del magenta con canvas y alfa real, elimina calles blancas y escala con vecino más cercano a 56 px de alto; registra textura (`jefe-<id>-idle`) y animación `jefe-<id>-idle-down` (4 fps, repeat -1). `createAgentSprite` crea el sprite con `origin(0.5,1)`, `depth = y`, cursor de mano y `pointerdown` → `onSelect(agentId)`.
- `OfficeScene` construye las texturas en `create`, escucha `OFFICE_EVENTS.state` y crea cada jefe cuando llega su agente al estado, en el puesto de su departamento (`OFFICE_DESKS` por `roomId`), emitiendo la selección con `bridge.selectAgent(agentId)`. Limpia el listener en `shutdown`. Solo animación idle, sin movimiento ni `update()`.

## Por qué

- Cargar el manifiesto en `BootScene` evita duplicar rutas en `src/game` y permite que `OfficeScene.preload` cargue las rutas que vengan del manifiesto.
- Los PNG de T002 son 1024×1024 sin alfa, con calles blancas y fondo magenta; un `load.spritesheet` directo de 256×256 mostraría fondo opaco y celdas desplazadas. El procesado en canvas da transparencia real, recorta al personaje y deja un spritesheet limpio en memoria, sin tocar `public/assets/` ni añadir dependencias.
- El cuadrado magenta se detecta por el tramo contiguo más largo de columnas/filas con cobertura ≥25%, para ignorar calles blancas y posibles bordes de la celda vecina.
- Solo se procesa la fila frontal/down (la única necesaria para jefes quietos en reposo); las filas 2-4 mezclan direcciones según `notes` y no se usan.
- La creación de sprites es perezosa desde el estado real del Bridge (no hardcodea agentes): soporta estado pendiente y estado que llega después de `create`.

## Archivos

- creado: `src/game/entities/AgentSprite.js`
- modificado: `src/game/scenes/OfficeScene.js`
- modificado: `src/game/scenes/BootScene.js`
- log guardado por el orquestador (el agente-phaser solo tiene permiso de edición en `src/game/**`)
- leído: `docs/planes/003-oficina-base/specs/005_jefes-phaser.md`, `AGENTS.md`, `docs/informacion_proyecto/modulos/office.md`, `docs/informacion_proyecto/convenciones.md`, `docs/informacion_proyecto/workflow.md`, `docs/planes/003-oficina-base/plan.md`, `public/assets/office-manifest.json`, los PNG `public/assets/sprites/heads/jefe-*.png`, `src/game/*`, `src/server/modules/office/office.service.js`, logs `logs_phaser/001_escena-phaser.md` y `logs_comfy/001_sprites-jefes.md`, skills `phaser3`, `spritesheets-animaciones` y `codigo-biel`

## Resultado

Criterio de aceptación: **cumplido en código** (6 jefes en su puesto con idle y `pointerdown` emitiendo su id por `OFFICE_EVENTS.agentSelected`), **no verificado en ejecución** por no tener shell/tests en este rol.

## Problemas y pendientes

- Siguen pendientes de T006: añadir/instalar `phaser` en `package.json` y `publicDir: '../../public'` en `vite.config.js` (detectados en T004); sin eso el canvas no arranca.
- T006 debe enviar el estado con `sendOfficeState`; si no llega estado, no se crea ningún jefe (no se hardcodean agentes).
- Limitación conocida: solo se usa la fila frontal/down y los 4 frames son casi idénticos (nota del manifiesto), así que el reposo se ve prácticamente estático; no se procesan direcciones left/right/up.
- Si el manifiesto no carga, `OfficeScene` emite un `console.warn` y no muestra jefes.
- Sin verificar en ejecución la API `textures.addSpriteSheet` con canvas ni el resultado visual del recorte/chroma-key; riesgo: si el magenta real varía más de 36 por canal o si `addSpriteSheet` no acepta canvas en la versión de Phaser que instale T006, habría que ajustar tolerancia o usar `addCanvas` + `texture.add` (lo cubrirá T008).
