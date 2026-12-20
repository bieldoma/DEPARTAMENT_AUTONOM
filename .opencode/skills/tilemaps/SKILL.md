---
name: tilemaps
description: Cubre la creación en Tiled y la carga en Phaser 3.90 de mapas por capas con tilesets pixel-art y colisiones para la oficina; úsala al diseñar o modificar mapas, tilesets y límites de colisión en src/game.
---

# Tilemaps de la oficina

## Objetivo

Montar la oficina virtual con mapas ortogonales de Tiled exportados a JSON, cargados por Phaser 3.90 con capas separadas (suelo, decorado, colisiones) y un tileset pixel-art coherente.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/mapa-capas.md](references/mapa-capas.md) | Crear o editar el mapa en Tiled, decidir capas, tamaños de tile, tileset embebido y JSON válido. |
| [references/colisiones-tilesets.md](references/colisiones-tilesets.md) | Cargar mapa y tileset con `load.tilemapTiledJSON`, construir capas con `make.tilemapLayer`, colisiones y límites de rendimiento. |

## Reglas generales

- Tamaño de tile del proyecto: 16 o 32 px. Elige uno para toda la oficina y no lo mezcles con el tamaño de píxel de los sprites sin justificarlo.
- Mapas en `public/assets/maps/<nombre>.json` (JSON de Tiled, no TMX). Tilesets en `public/assets/tilesets/<nombre>.png`.
- Capas fijas en orden: `ground` (suelo), `decor` (muebles y decorado), `overhead` solo si hace falta tapar al personaje, `collisions` (colisiones, invisible).
- El tileset va embebido en el JSON con `firstgid: 1`; sin referencias externas `.tsx`/`.tsj`.
- Márgenes y separación del tileset en 0; cada tile ocupa exactamente `tilewidth × tileheight`.
- Las colisiones se resuelven en la capa `collisions` o con cuerpos estáticos de muebles; no se calculan a mano en `update()`.
- Todo el código de carga y colisión vive en `src/game/` y respeta `codigo-biel` (`for`, `function`, sin `.find`, spread, `forEach` ni arrow functions).

## Errores típicos

- Exportar desde Tiled con tileset externo y cargar el JSON sin la imagen → mapa sin gráficos o error de textura.
- `addTilesetImage` con el nombre del archivo en vez del nombre del tileset de Tiled → devuelve `null`.
- `firstgid` distinto de 1: todos los tiles aparecen desplazados.
- Activar colisiones sobre la capa `decor` y bloquear pasillos enteros.
- Mapa en modo infinito o con dimensiones no enteras de tile.
- Tileset con paleta, luz o escala distintas al resto de la oficina.

## Criterios de calidad

- [ ] El JSON de Tiled carga en Phaser sin avisos y muestra las capas en el orden correcto.
- [ ] `ground` no tiene huecos y `decor` se dibuja encima sin tapar indebidamente a los personajes.
- [ ] La capa `collisions` es invisible y coincide con muebles y paredes reales.
- [ ] Mundo físico y cámara comparten los límites en píxeles del mapa.
- [ ] El mapa mantiene menos de 3–4 capas de tiles y sin tilesets duplicados.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
