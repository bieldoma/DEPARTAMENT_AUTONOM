# T005 — 6 jefes en reposo y selección

- Plan: 003-oficina-base
- Tarea: T005
- Subagente: agente-phaser

## Objetivo

Colocar a los 6 jefes en su puesto con la animación de reposo y permitir seleccionarlos.

## Archivos

- `src/game/scenes/OfficeScene.js`, `src/game/entities/AgentSprite.js`

## Pasos

1. Cargar `public/assets/office-manifest.json` y los 6 spritesheets de `public/assets/sprites/heads/`.
2. Crear los sprites animados (solo `idle`) en el puesto de su departamento.
3. `pointerdown` sobre un sprite emite `onAgentSelected(agentId)` hacia Vue.
4. Sin movimiento ni animaciones extra.

## Criterio de aceptación

- Los 6 jefes aparecen en su puesto, en reposo, y el clic emite el id del agente.

## Límites

- Solo `src/game/`.
