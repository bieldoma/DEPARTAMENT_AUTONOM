# T003 — Assets y manifiesto actualizados

- Plan: 005-recursos-animaciones
- Tarea: T003
- Subagente: implementador

## Objetivo

Llevar al proyecto los assets generados y describirlos en el manifiesto.

## Archivos

- `public/assets/tilesets/`, `public/assets/furniture/`, `public/assets/scenes/`
- `public/assets/sprites/heads/anim-*.png`
- `public/assets/office-manifest.json`

## Pasos

1. Copiar los assets de T001 y T002 a las carpetas indicadas.
2. Actualizar el manifiesto: tiles, mobiliario, frames y series de animación por jefe.
3. Comprobar que cada archivo referenciado existe.

## Criterio de aceptación

- Todos los assets están en `public/assets/` y el manifiesto es JSON válido con las 8 animaciones.

## Límites

- No tocar `src/game/`. No escribir tests.
