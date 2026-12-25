# T006 — Phaser: pose fija sentado, caminar en 4 direcciones y etiquetas

- Plan: 011-oficina-hexagonal
- Tarea: T006
- Subagente: agente-phaser

## Objetivo

Que cada agente muestre su imagen fija por dirección cuando está sentado o en reposo, camine con la animación `mover` en 4 direcciones cuando cambia de sitio y lleve encima una etiqueta con estado y progreso.

## Contexto

- Imágenes fijas por dirección: `manifest.agents[slug][direccion]` (p. ej. `/assets/sprites/agents/analisis/analisis-down.png`).
- Hojas de caminar 4×4: `manifest.animations['jefe-<slug>']['mover']`; el CEO usa `manifest.ceo.mover` registrada en T005.
- `GET /api/office/state` añade `progress` 0-100 por agente y subagente (T004).
- Estados reales: `available`, `working`, `researching`, `coding`, `designing`, `reviewing`, `in_meeting`, `waiting`, `waiting_instructions`, `blocked`, `finished`, `error`.

## Comportamiento

1. **En reposo / sentado** (no se está moviendo): sprite con la imagen fija de su dirección actual, sin ninguna animación. Al sentarse en la silla de reunión, la dirección mira hacia la mesa (la del sector opuesto a la silla).
2. **Al cambiar de destino**: tween hasta el destino reproduciendo la animación de caminar en la dirección del desplazamiento (`up`, `down`, `left`, `right` según `getDirectionFromDelta`). Al terminar, vuelve a la imagen fija de la dirección de llegada.
3. **CEO**: mismas reglas con las texturas `ceo-*` y la hoja `ceo-mover`; su puesto es delante de la mesa y no tiene silla.
4. **Etiqueta** (`Phaser.GameObjects.Text`, origen `0.5,1`, centrada sobre la cabeza, por encima del sprite y siguiendo el tween, también para subagentes):
   - Texto = estado en catalán: `available` → `Disponible`; `working`, `researching`, `coding`, `designing` → `Treballant`; `reviewing` → `Revisant`; `in_meeting` → `En reunió`; `waiting`, `waiting_instructions` → `Dormint`; `blocked` → `Bloquejat`; `finished` → `Finalitzat`; `error` → `Error`.
   - Si el estado es de trabajo (`working`, `researching`, `coding`, `designing`) y `progress` es número: añadir ` NN%`, p. ej. `Treballant 40%`.
   - Estilo pequeño (12 px, negrita) legible sobre las salas; se actualiza con cada sincronización de estado y se destruye con el sprite.

## Archivos

- Modificar: `src/game/scenes/OfficeScene.js`, `src/game/entities/AgentSprite.js`, `src/game/systems/AnimationMap.js` (mapeo estado → texto de etiqueta y es estado de trabajo).

## Criterio de aceptación

- Dado un agente en su puesto, cuando la escena se dibuja, entonces muestra la imagen fija de su dirección y ninguna animación se reproduce.
- Dado un agente que cambia a `in_meeting`, cuando cambia el estado, entonces se mueve con la animación de caminar en la dirección del desplazamiento y al llegar queda fijo en la silla mirando a la mesa.
- Sobre cada agente (CEO incluido) se ve su etiqueta; si pasa de `waiting` a `working` con `progress` 40, la etiqueta cambia de `Dormint` a `Treballant 40%`.

## Límites

- Solo `src/game`; sin cambios de backend ni de manifiesto.
