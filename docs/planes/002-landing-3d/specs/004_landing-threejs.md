# T004 — Plantilla de landing con Three.js

- Plan: 002-landing-3d
- Tarea: T004
- Subagente: implementador

## Objetivo

Plantilla de landing page que muestra una escena 3D con Three.js.

## Archivos

- `templates/landing/index.html`, `templates/landing/scene.js`

## Pasos

1. `index.html`: cabecera, hero con canvas 3D, servicios y contacto, con estilos propios.
2. `scene.js`: escena Three.js (cámara, luces, render) que carga un modelo `.glb` con `GLTFLoader`.
3. La plantilla recibe por marcadores el nombre de la empresa, textos y el `.glb` generados por el flujo.
4. El resultado se copia a `storage/projects/<id>/landing/`.

## Criterio de aceptación

- Abierta en Playwright, la landing muestra un `<canvas>` con contenido 3D y sin errores de consola.

## Límites

- Sin Phaser. No escribir tests.
