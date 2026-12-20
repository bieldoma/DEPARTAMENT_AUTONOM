# T003 — Oficina: participantes a la sala de reuniones

- Plan: 004-reuniones-control
- Tarea: T003
- Subagente: agente-phaser

## Objetivo

Reflejar en la oficina que un agente está en reunión.

## Archivos

- `src/game/scenes/OfficeScene.js`, `src/game/systems/OfficeLayout.js`

## Pasos

1. Cuando el estado del agente pasa a `in_meeting`, mover su sprite a la sala de reuniones (desplazamiento simple, sin spritesheet de animación completa).
2. Al terminar (`meeting.closed` o cambio de estado), devolverlo a su puesto.
3. Solo reacciona a eventos reales del backend.

## Criterio de aceptación

- Un participante con estado `en reunión` aparece en la sala y vuelve a su puesto al cerrarse.

## Límites

- Solo `src/game/`. No añadir animaciones nuevas (plan 005).
