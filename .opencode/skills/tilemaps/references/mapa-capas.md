# Mapa, capas y tileset

## Decisión de tamaño

- Tile de 16 px: más densidad y detalle por pantalla; sprites de personaje de 16–32 px.
- Tile de 32 px: oficina más legible a zoom entero (1x/2x); sprites de 32–48 px.
- Fija el valor en `src/game/utils/game-config.js` (`TILE_SIZE`) y acompáñalo en todos los mapas y tilesets. No mezcles 16 y 32 en el mismo mapa.
- Resolución lógica de la escena = `tilesX × TILE_SIZE` × `tilesY × TILE_SIZE`. Ejemplo: 40×25 tiles de 32 px = 1280×800 px.

## Tileset

- Una sola imagen PNG por tema (oficina) en `public/assets/tilesets/office-tiles.png`.
- Cuadrícula regular sin margen ni separación (`margin: 0`, `spacing: 0`); el ancho y alto de la imagen deben ser múltiplos del tamaño de tile.
- Paleta limitada y compartida con sprites y fondo; luz superior izquierda coherente; vistas top-down 3/4 sin perspectiva cruzada.
- Deja tiles de "relleno" suficientes para paredes, suelos y alfombras, y evita tiles que dependan de vecinos si no vas a usar autotile.
- Los tiles que bloquean (pared, mesa, planta) deben verse claramente sólidos para que la colisión sea creíble.

## Capas en Tiled

1. Crear mapa: `File > New > New Map`, orientación `Orthogonal`, tile size = `TILE_SIZE`, tamaño fijo (no `Infinite`).
2. Añadir tileset embebido: `Map > Add External Tileset` y luego `Embed Tileset`, o crear el tileset dentro del mapa. Guardar como JSON (`*.json`, no `*.tmj` con referencias raras).
3. Crear capas en este orden y con estos nombres exactos:

| Capa | Tipo | Contenido | Visible en Phaser |
| --- | --- | --- | --- |
| `ground` | tiles | Suelo completo, alfombras, pasillos | sí |
| `decor` | tiles u objetos | Mesas, ordenadores, plantas, paredes | sí |
| `overhead` | tiles | Elementos que tapan al personaje (tejados, estantes altos) | sí, depth alto |
| `collisions` | tiles | Zonas bloqueadas (paredes, muebles) | no |

4. `overhead` solo si el mapa lo necesita; no crees capas vacías.
5. Rellena `ground` en toda la superficie sin huecos; si un tile no existe, usa un relleno neutro.
6. Pinta `collisions` con tiles sólidos (o uno cualquiera) en las celdas que bloquean el paso. No hace falta que sean visibles.
7. Guarda en `public/assets/maps/office.json`; comprueba que las capas y el tileset aparecen embebidos:

```json
{
  "width": 40,
  "height": 25,
  "tilewidth": 32,
  "tileheight": 32,
  "infinite": false,
  "layers": [
    { "type": "tilelayer", "name": "ground", "data": [1, 1, 1] },
    { "type": "tilelayer", "name": "decor", "data": [0, 0, 0] },
    { "type": "tilelayer", "name": "collisions", "data": [0, 0, 0] }
  ],
  "tilesets": [
    {
      "firstgid": 1,
      "name": "office-tiles",
      "image": "office-tiles.png",
      "imagewidth": 256,
      "imageheight": 256,
      "tilewidth": 32,
      "tileheight": 32,
      "columns": 8,
      "tilecount": 64,
      "margin": 0,
      "spacing": 0
    }
  ]
}
```

- `firstgid: 1` es obligatorio: el valor 0 en `data` significa "celda vacía".
- `name` del tileset (`office-tiles`) es el que se usa en `addTilesetImage`; `image` solo se resuelve como textura ya cargada en Phaser con esa clave.
- Si el JSON tiene varias capas de tilesets, cada una con `firstgid` consecutivo; lo normal es una sola.

## Zonas y objetos

- Para puntos de interés (puesto de cada agente, sala de reunión, entrada) usa una capa de objetos con nombre `markers` y un objeto por punto, con su nombre en inglés (`ceo-desk`, `meeting-room`).
- No guardes lógica en propiedades de tiles: la lógica de posiciones vive en `src/game/utils/` o en la capa de datos.

## Errores típicos

- Exportar `.tmj` o `.tmx` con ruta `../tilesets/office.tsx` que no existe en el navegador.
- Tileset con padding o spacing que Phaser interpreta como frames contiguos.
- Mapa 16 px con tileset dibujado a 32 px: cortes y tiles mal alineados.
- Capa `collisions` visible pintada con tiles de suelo.
- Nombres de capa en español o mayúsculas inconsistentes con las constantes de Phaser.

## Criterios de calidad

- [ ] JSON con `infinite: false`, `tilewidth`/`tileheight` iguales a `TILE_SIZE` y tileset embebido con `firstgid: 1`.
- [ ] Capas `ground`, `decor`, `collisions` (y `overhead` si aplica) con contenido coherente y sin huecos en el suelo.
- [ ] Tileset PNG múltiplo de `TILE_SIZE`, sin margen ni spacing, con la misma paleta que sprites y fondo.
- [ ] Los marcadores de puestos/salas caben en los tiles libres y no chocan con la capa `collisions`.
