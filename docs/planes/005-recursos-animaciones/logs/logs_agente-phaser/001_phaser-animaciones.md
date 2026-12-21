# 001 — Animaciones Phaser

- Plan: 005-recursos-animaciones
- Tarea: T004
- Agente: agente-phaser (deepseek-v4.1-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

- `src/game/systems/AnimationMap.js` (nuevo): tabla estado real → animación, fps, lectura de `animationGrid`/`animationNames`/`animations`, agente → `jefe-<slug>`, clave de animación y dirección por vector.
- `src/game/entities/AgentSprite.js`: procesado de hojas 4×4 con chroma-key por celda (magenta, calles blancas y paneles), caja común, escalado a 56 px y 16 frames; procesado de mobiliario; `playAgentAnimation` sin reinicios; respaldo de imagen fija v2.
- `src/game/scenes/OfficeScene.js`: precarga de tilesets, mobiliario y 48 hojas; registro de animaciones; mapa con tilemap 30×20 de 32 px (3 suelos, 2 paredes, ventana) y 13 muebles; etiquetas; animación por estado y `mover` en desplazamientos.
- `src/game/systems/OfficeLayout.js`: salas alineadas a la rejilla de 32 px; puestos y sillas sin cambios.

Mapeo: `available`→`saludar`; `working/researching/coding/designing`→`typing`; `reviewing`→`interaccion`; `in_meeting`→`hablar` (y `mover` al ir a la sala); `waiting/waiting_instructions/blocked`→`dormir`; `finished`→`celebrar`; `error`→`interaccion`; desconocido→`saludar`. Cambio de destino→`mover` en dirección del vector y al llegar animación del estado.

Eventos: `agent.updated` (agents.service y meetings.service) dispara estado/posición; `office:state` inicial y `office:event` re-sincronizan. Sin aleatoriedad.

## Por qué

- Mapeo centralizado y determinista; `correr` registrada sin estado que la dispare.
- Carga desde manifiesto v3; `agents` v2 queda como respaldo.
- Chroma-key por celda reutilizando el patrón del plan 003; propagación desde el borde para calles blancas (`anim-jefe-diseno-3d-mover.png`) y paneles (`anim-jefe-calidad-interaccion.png`), con caja común para evitar saltos de escala/pies.
- No había JSON de Tiled ni escenas nuevas: tilemap construido en código y salas alineadas a 32 px.
- Descartado usar escenas PNG del plan 003 y registrar animaciones por sprite.

## Archivos

- creado: `src/game/systems/AnimationMap.js`
- modificado: `src/game/entities/AgentSprite.js`
- modificado: `src/game/scenes/OfficeScene.js`
- modificado: `src/game/systems/OfficeLayout.js`
- leído: `AGENTS.md`, `convenciones.md`, `workflow.md`, `modulos/office.md`, `plan.md`, `specs/004_phaser-animaciones.md`, logs T002/T003, `office-manifest.json`, `src/game/**`, `office.service.js`, `agents.service.js`, `meetings.service.js`, `OfficeView.vue`, `office.store.js`, `useWebSocket.js`, `tests/e2e/office.spec.js`, skills `codigo-biel`, `spritesheets-animaciones`, `tilemaps`

## Resultado

Criterio de aceptación: cumplido (sin verificación en navegador; no ejecuté comandos ni tests). Cada cambio de estado real dispara su animación y los desplazamientos usan `mover`; el mapa usa los 6 tilesets y 13 muebles. Pendiente de Playwright/Vitest.

## Problemas y pendientes

- `.opencode/skills/phaser3/` no existe; usé `spritesheets-animaciones`, `tilemaps` y `codigo-biel`.
- Sin ejecución real: validar en navegador `make.tilemap`/`putTileAt`, frames `'0'..'15'` y coste de procesar 48 hojas en `create()`.
- Filas de dirección no estrictas en varias hojas (T002); se usa `animationGrid`.
- Recorte de paneles de `anim-jefe-calidad-interaccion.png` heurístico (color dominante ≥12 % contiguo al fondo).
- `correr` registrada sin uso; T005 (subagentes) no tocada; `public/assets/scenes/` sin usar.
