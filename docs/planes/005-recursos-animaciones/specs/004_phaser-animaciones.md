# T004 — Phaser: animaciones y movimiento por eventos reales

- Plan: 005-recursos-animaciones
- Tarea: T004
- Subagente: agente-phaser

## Objetivo

Que la oficina use tilesets, mobiliario y animaciones reales, disparadas por el estado de los agentes.

## Archivos

- `src/game/scenes/OfficeScene.js`, `src/game/entities/AgentSprite.js`, `src/game/systems/AnimationMap.js`

## Pasos

1. Cargar tilesets y mobiliario del manifiesto; sustituir los rectángulos por tiles.
2. Registrar las animaciones de cada jefe desde los spritesheets.
3. Mapear estado real → animación (`trabajando`/`programando` → typing, `en reunión` → mover a la sala, `bloqueado` → esperar, etc.).
4. Sin animaciones aleatorias: todo cambia por eventos WS.

## Criterio de aceptación

- Cada cambio de estado real dispara la animación correspondiente y el mapa usa tiles y mobiliario.

## Límites

- Solo `src/game/`.
