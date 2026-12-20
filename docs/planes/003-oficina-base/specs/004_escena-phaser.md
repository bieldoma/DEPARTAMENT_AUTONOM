# T004 — Escena Phaser: mapa y salas

- Plan: 003-oficina-base
- Tarea: T004
- Subagente: agente-phaser

## Objetivo

Primera escena Phaser 3 de la oficina en `src/game/`.

## Archivos

- `src/game/main.js`, `src/game/config.js`, `src/game/scenes/BootScene.js`, `src/game/scenes/OfficeScene.js`, `src/game/systems/Bridge.js`, `src/game/systems/OfficeLayout.js`, `src/game/utils/assets.js`

## Pasos

1. `main.js`: instancia `Phaser.Game` dentro del contenedor que indique `Office.vue` (id `office-canvas`).
2. `OfficeScene.js`: dibuja el mapa con el despacho del CEO, 6 espacios de departamento, puestos y sala de reuniones (tiles o rectángulos con etiqueta mientras no haya tileset).
3. `Bridge.js`: recibe el estado inicial (`/api/office/state`) y los eventos WS; expone `onAgentSelected`.
4. Escala ajustada al contenedor; sin animaciones aleatorias.

## Criterio de aceptación

- La escena carga y muestra las 8 zonas (despacho, 6 departamentos, sala de reuniones).

## Límites

- Solo `src/game/`. Sin animaciones de movimiento (plan 005).
