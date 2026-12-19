# T002 — Assets y manifiesto de la oficina

- Plan: 003-oficina-base
- Tarea: T002
- Subagente: implementador

## Objetivo

Llevar los spritesheets de reposo al proyecto y declarar el manifiesto de la oficina.

## Archivos

- `public/assets/sprites/heads/jefe-analisis.png`, `jefe-creativo.png`, `jefe-desarrollo.png`, `jefe-calidad.png`, `jefe-entregas.png`, `jefe-diseno-3d.png`
- `public/assets/office-manifest.json`

## Pasos

1. Copiar los 6 spritesheets devueltos por T001 a `public/assets/sprites/heads/` con esos nombres.
2. `office-manifest.json`: tamaño de frame, número de direcciones y frames, ruta de cada sprite y serie de animación `idle`.
3. Verificar que cada PNG existe y tiene tamaño no nulo.

## Criterio de aceptación

- Los 6 PNG están en `public/assets/sprites/heads/` y el manifiesto es JSON válido.

## Límites

- No tocar `src/game/`. No escribir tests.
