# T005 — Phaser: mapa hexagonal isométrico con las 8 salas y el CEO

- Plan: 011-oficina-hexagonal
- Tarea: T005
- Subagente: agente-phaser

## Objetivo

Sustituir el mapa de habitaciones rectangulares por 8 salas isométricas en hexágono, con la sala de reuniones en el centro y el despacho del CEO arriba; colocar puestos, sillas y al CEO delante de su mesa.

## Contexto

- `office-manifest.json` v4 trae `rooms` (id → ruta), `roomHeight` (380) y `ceo`.
- `OfficeScene.js` dibuja hoy tiles, mobiliario, sillas y etiquetas; los ids de sala son `ceo-office`, `meeting-room`, `department-1`..`department-6` (los del backend).
- Imágenes de sala con fondo magenta plano: el chroma-key existente (`AgentSprite.js`) sirve como base.

## Contrato de layout (`OfficeLayout.js`)

- `GAME_CONFIG` en `config.js`: `width: 1280`, `height: 960`.
- `OFFICE_ROOMS` (mismas claves de siempre; `x`,`y` = centro de la sala en pantalla, más `width`/`height` del área útil):
  - `meeting-room`: centro `(640, 480)`.
  - `department-1` Análisis `(360, 210)`; `department-2` Creativo `(920, 210)`; `department-3` Desarrollo `(1090, 480)`; `department-4` Calidad `(920, 750)`; `department-5` Entregas `(360, 750)`; `department-6` Diseño 3D `(190, 480)`.
  - `ceo-office`: anexo arriba en el centro, `(640, 150)`.
  - Las 6 salas de departamento forman el hexágono alrededor de la sala de reuniones; ajusta como máximo ±40 px para evitar solapes entre imágenes.
- `OFFICE_DESKS`: un puesto por sala (`desk-ceo` y `desk-department-1..6`) dentro de su sala.
- `MEETING_FURNITURE`: mesa redonda tipo barbacoa en el centro de `meeting-room` y 8 sillas en círculo a su alrededor; `getMeetingSeatPosition(index)` devuelve la posición de la silla `index % 8`.
- CEO: `desk-ceo` con mesa, **sin silla**; su posición de trabajo es delante de la mesa (debajo en pantalla).
- Pantalla completa: en `src/game/main.js`, `scale.mode: Phaser.Scale.RESIZE` y `autoCenter: Phaser.Scale.NO_CENTER` (sin ancho/alto fijos: el juego toma el tamaño del contenedor, que T003 hace igual a la ventana). En `OfficeScene.js`, la cámara principal se ajusta al tamaño de la ventana: `zoom = Math.min(width / 1280, height / 960)` y `centerOn(640, 480)`; escuchar `this.scale.on('resize', ...)` para recalcular al redimensionar y desuscribirse en el `shutdown`. Las coordenadas del mundo siguen en 1280×960.

## Pasos

1. Añadir a `AgentSprite.js` el procesado de imagen de sala (chroma-key + recorte + escalado a `roomHeight`) reutilizando `buildSpriteCanvas`; registrarlo como textura.
2. En `OfficeScene.js`: precargar `manifest.rooms` y `manifest.ceo`; sustituir tiles/paredes por las 8 imágenes con `setDepth` según su `y` (las de abajo por encima de las de arriba) y las etiquetas de sala en catalán encima de cada imagen (sin cuadrados de color).
3. Dibujar mobiliario: una mesa de oficina por departamento, silla de departamento, mesa redonda y 8 sillas de reunión; el despacho del CEO sin silla.
4. El CEO se dibuja con las texturas de `manifest.ceo` (fijo `down` en su mesa) en su posición delante de la mesa.
5. Registrar `ceo-mover` como animación `ceo-mover-<direccion>` con la rejilla 4×4 (`getAnimationGrid`) para que T006 la use.
6. Eliminar el dibujo de `FLOOR_ROOMS`/`WALL_ROOMS`/ventanas; no borrar assets.

## Archivos

- Modificar: `src/game/config.js`, `src/game/main.js`, `src/game/systems/OfficeLayout.js`, `src/game/entities/AgentSprite.js`, `src/game/scenes/OfficeScene.js`.

## Criterio de aceptación

- Al abrir la oficina se ven las 8 imágenes de sala en hexágono con la sala de reuniones en el centro y el despacho del CEO arriba, con sus etiquetas en catalán y sin errores de consola.
- Hay 1 puesto y silla por departamento, mesa redonda con 8 sillas en la sala central y ningún asiento para el CEO; el CEO aparece delante de su mesa en silla de ruedas.
- El canvas ocupa toda la ventana; al cambiar el tamaño de la ventana el mapa entero sigue visible, centrado y sin recortarse.

## Límites

- Solo `src/game`; no tocar backend, manifiesto ni tests. El comportamiento de sprites y etiquetas de agentes es de T006.
