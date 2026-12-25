# Módulo media

## Responsabilidad

Generación y almacenamiento de recursos visuales de la oficina y del producto con ComfyUI local.

## Especificación

- Recursos: personajes, spritesheets, animaciones, tilesets, habitaciones, mobiliario, objetos, decorativos y escenarios.
- Se generan con `agente-comfy` a través del MCP `comfy-mcp` (ComfyUI local en `127.0.0.1:8188`).
- Hoja de sprites de referencia: 4 direcciones × 4 frames por animación.
- Animaciones documentadas: reposo, mover, correr, hablar, typing, saludar, celebrar, dormir e interacción.
- Coherencia con Phaser 3: dimensiones, perspectiva, iluminación, paleta, transparencias y animaciones.
- Nunca se usan nodos de pago sin autorización del propietario.
- Carpeta de assets: a fijar en la spec.

## Flujo

1. Se pide un recurso con su descripción.
2. `agente-comfy` ejecuta el flujo y devuelve la ruta del archivo.
3. El backend lo registra y queda disponible para la oficina.

## Permisos

- Generación: `agente-comfy` (solo lectura y MCP, no edita archivos).
- Lectura: interfaz y oficina.

## Estado actual

2026-12-20 — plan 003-oficina-base (T001, T002): 6 spritesheets de reposo de los jefes en `public/assets/sprites/heads/jefe-{analisis,creativo,desarrollo,calidad,entregas,diseno-3d}.png` (1024×1024, 4×4 celdas de 256 px, generados con ComfyUI local, plantilla `image_z_image_turbo`, Z-Image-Turbo) y manifiesto `public/assets/office-manifest.json` (frame 256, 4 direcciones × 4 frames, rutas de cada sprite y `idle.frames [0..3]`). Limitaciones conocidas: sin canal alfa (fondo magenta y calles blancas entre celdas), orden de filas por dirección no estricto y frames de reposo casi idénticos; el recorte y el chroma-key se hacen en `src/game/entities/AgentSprite.js`.

2026-12-21 — ajuste directo (rama `ajuste/oficina-sprites`, sobre el plan 003): sprites de los 6 jefes por dirección en `public/assets/sprites/agents/<slug>/<slug>-{down,left,right,up}.png` y `office-manifest.json` v2 (imagen fija por dirección, sin animación `idle`); 24 variantes de elementos por sala en `public/assets/rooms/<sala>/<elemento>-vN.png` con `rooms-manifest.json` v1; assets genéricos en `public/assets/furniture/`; estilos finales y escena completa en `public/assets/rooms-final/` (mockups rechazados por el propietario) y 9 escenas top-down generadas con ComfyUI en `public/assets/escenas/` (`oficina-completa.png` y una por sala); 51 variantes de `rooms/` eliminadas por el propietario. `src/game/entities/AgentSprite.js` dibuja la imagen fija de la dirección del agente con chroma-key del magenta. Limitaciones conocidas: sombra morada residual en `analisis-left` y `calidad-*`, motas bajo los pies en algunas direcciones, `creativo-left` es un perfil 3/4 frontal y las escenas no usan imagen-referencia (la oficina completa es aproximada). `INT-003` y 43 tests de backend en verde.

2026-12-21 — plan 005-recursos-animaciones (T001–T003): 67 assets generados con ComfyUI local (`image_z_image_turbo`, Z-Image-Turbo): 6 tilesets en `public/assets/tilesets/`, 13 elementos de mobiliario, decorativos y sala de reuniones en `public/assets/furniture/` con sufijo `-p005` y 48 spritesheets de animación de los 6 jefes en `public/assets/sprites/heads/anim-<jefe>-<animacion>.png` (8 animaciones × 4 direcciones × 4 frames, 1024×1024). Manifiesto `public/assets/office-manifest.json` v3 (91 rutas, 0 faltantes) con `tiles`, `furniture`, `animationNames`, `animationGrid` (256 px, 4×4) y `animations` (6 jefes × 8); conserva `agents` intacto. Limitaciones conocidas: sin canal alfa (fondo magenta y calles blancas en `anim-jefe-diseno-3d-mover.png`, paneles de color en `anim-jefe-calidad-interaccion.png`), filas de dirección no estrictas y frames que no son ciclos perfectos; el recorte y el chroma-key se hacen en Phaser (`src/game/entities/AgentSprite.js`).

2026-12-25 — plan 011-oficina-hexagonal (T001–T003): 13 PNG añadidos con ComfyUI local (`image_z_image_turbo`, Z-Image-Turbo, sin nodos de pago): 8 salas isométricas pixel-art 1024×1024 en `public/assets/rooms-iso/` (`sala-reuniones`, 6 departamentos y `ceo-office`) y 5 sprites del CEO en silla de ruedas con traje y bigote en `public/assets/sprites/agents/ceo/` (`ceo-down/left/right/up.png` y `ceo-mover.png` 4×4 compuesto de 16 celdas). Manifiesto `public/assets/office-manifest.json` v4: `roomHeight` 380, `rooms` (8 rutas), `ceo` (5 rutas), conserva `agents`, `tiles`, `furniture` y animaciones; normalización de los 5 PNG del CEO a fondo `#FF00FF` y composición de la hoja `mover` en T003. Limitaciones conocidas: el fondo de las salas quedó rosado (~#d0508c) y se recorta por chroma-key.
