# Carga, colisiones y rendimiento

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Carga en preload

```js
// src/game/scenes/office-scene.js (fragmento)
preload() {
  this.load.image('office-tiles', 'assets/tilesets/office-tiles.png');
  this.load.tilemapTiledJSON('office-map', 'assets/maps/office.json');
}
```

- Las rutas son relativas a la raíz pública (`public/` → `/assets/...`). Si la app se sirve en subruta, configura `this.load.setBaseURL(...)` una vez en la escena de arranque.
- La clave de imagen (`office-tiles`) debe coincidir con lo que use `addTilesetImage`.
- Carga solo lo que la escena use; si hay varias salas, carga sus mapas en la escena correspondiente.

## Crear mapa y capas

```js
createMap() {
  var map = this.make.tilemap({ key: 'office-map' });
  var tileset = map.addTilesetImage('office-tiles', 'office-tiles');
  if (!tileset) {
    console.error('Tileset no encontrado: revisa el nombre en Tiled');
    return null;
  }
  var ground = map.createLayer('ground', tileset, 0, 0);
  var decor = map.createLayer('decor', tileset, 0, 0);
  var collisions = map.createLayer('collisions', tileset, 0, 0);
  collisions.setVisible(false);
  ground.setDepth(0);
  decor.setDepth(1);
  var overhead = map.createLayer('overhead', tileset, 0, 0);
  if (overhead) {
    overhead.setDepth(10000);
  }
  return { map: map, ground: ground, decor: decor, collisions: collisions };
}
```

- Primer argumento de `addTilesetImage`: nombre del tileset en el JSON de Tiled. Segundo: clave de la imagen cargada. Tercer y cuarto (opcionales): `tileWidth`, `tileHeight` si no coinciden con el mapa.
- `make.tilemapLayer(layerIndex | layerName, tileset, x, y)` sirve para crear capas dinámicas o referenciar una capa por índice; para capas fijas usa `map.createLayer` en el orden de dibujo.
- Comprueba el retorno de `createLayer` antes de usar `setDepth` o colisiones; devuelve `null` si la capa no existe.
- `ground` y `decor` pueden compartir tileset; si el mapa usa dos tilesets, pasa un array `[tilesetA, tilesetB]`.

## Colisiones

```js
setupCollisions(map, collisionsLayer, player) {
  collisionsLayer.setCollisionByExclusion([-1]);
  this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
  player.setCollideWorldBounds(true);
  this.physics.add.collider(player, collisionsLayer);
  this.cameras.main.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
}
```

- `setCollisionByExclusion([-1])`: todo tile colocado en la capa colisiona; la celda vacía (-1) no.
- Alternativa por propiedades: en Tiled marca los tiles con `collides: true` y usa `collisionsLayer.setCollisionByProperty({ collides: true })`.
- No uses `setCollisionByExclusion` sobre `ground` ni `decor`: la capa `collisions` invisible es la única fuente de bloqueo de tiles.
- Muebles que no encajan en la cuadrícula: añádelos a un `staticGroup` con `this.physics.add.collider(player, furnitureGroup)`; ajusta el cuerpo con `body.setSize(w, h)` y `body.setOffset(x, y)` al colocar el sprite.
- Para zonas de paso (puertas, alfombras) no pintes colisión; para pasillos estrechos deja al menos 2 tiles libres (1 para el cuerpo del agente y margen).

## Coherencia visual

- `decor` con depth fijo 1 queda siempre bajo los personajes (depth = y); si un mueble alto debe tapar al personaje que pasa por detrás, dibújalo en `overhead` o como sprite con depth mayor que la `y` del agente.
- Los tiles de pared y muebles deben coincidir con la rejilla de `collisions`: un mueble de 2×1 tiles ocupa 2×1 celdas de colisión; la línea de suelo de puertas y pasillos conecta sin escalones.
- No mezcles paletas ni niveles de zoom lógico entre tilesets; si un mueble no encaja con la iluminación del set, regenéralo antes de añadirlo.

## Límites de rendimiento

- Máximo recomendado: 2–3 capas de tiles visibles y una capa de colisiones por mapa.
- Tamaño de mapa orientativo para la oficina: hasta 64×64 tiles de 32 px (2048×2048 px). Más grande obliga a dividir en salas o escenas.
- Evita tiles animados en masa: cada tile animado consume actualizaciones; úsalo solo en detalles (pantallas, agua). Las colisiones estáticas no se recalculan cada frame.
- Si un mapa crece, divide la oficina en zonas con capas estáticas y oculta las capas sin uso en lugar de crear docenas de sprites.

## Errores típicos

- `addTilesetImage` devuelve `null` porque el nombre de Tiled o la clave de textura no coinciden; olvidar `physics.world.setBounds` o crear la capa `overhead` cuando no existe.
- Aplicar colisiones a `decor` y bloquear mesas de paso o alfombras; cuerpo de físicas más grande que el sprite y choques contra paredes invisibles.
- Rutas absolutas `/assets/...` que fallan si la app se sirve en subcarpeta.

## Criterios de calidad

- [ ] El mapa carga sin errores con `addTilesetImage` no nulo y capas existentes comprobadas.
- [ ] Solo `collisions` (y muebles estáticos) bloquean; los pasillos y puertas son transitables.
- [ ] Mundo físico y cámara limitados a `map.widthInPixels × map.heightInPixels`.
- [ ] Depth de capas y entidades ordena correctamente personajes, decorado y overhead.
- [ ] Se respetan los límites de capas, tamaño y tiles animados.
