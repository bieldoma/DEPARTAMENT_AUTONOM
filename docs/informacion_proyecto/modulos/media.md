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
