# Escenas e input

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Arranque del juego

Exporta una función que cree la instancia y devuelva el control para destruirla. El componente Vue solo llama a esta función y monta el contenedor.

```js
// src/game/main.js
import Phaser from 'phaser';
import OfficeScene from './scenes/office-scene.js';
import { GAME_CONFIG } from './utils/game-config.js';

export function createOfficeGame(parentId) {
  var config = {
    type: Phaser.AUTO,
    parent: parentId,
    backgroundColor: '#1b1f2a',
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_CONFIG.width,
      height: GAME_CONFIG.height
    },
    scene: [OfficeScene]
  };
  return new Phaser.Game(config);
}
```

- `GAME_CONFIG` vive en `src/game/utils/game-config.js` con resolución lógica, claves de escena y constantes.
- El contenedor lo crea Vue; `src/game/main.js` no consulta el DOM global.
- Para desmontar: guarda la instancia y llama a `game.destroy(true)` una sola vez.

## Ciclo de una escena

```js
// src/game/scenes/office-scene.js
import Phaser from 'phaser';
import { SCENE_KEYS } from '../utils/game-config.js';
import { createOfficeBridge } from '../systems/office-bridge.js';

export default class OfficeScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.office);
  }
  preload() {
    this.load.image('office-tiles', 'assets/tilesets/office-tiles.png');
    this.load.spritesheet('ceo-idle', 'assets/sprites/ceo-idle.png', { frameWidth: 32, frameHeight: 48 });
  }
  create() {
    this.bridge = createOfficeBridge(this);
    this.events.once('shutdown', function () {
      this.bridge.destroy();
    }, this);
  }
  update(time, delta) {
    this.bridge.applyPending(delta);
  }
}
```

- `preload()` carga assets; `create()` construye mundo, sistemas y listeners; `update(time, delta)` aplica cambios pendientes.
- `delta` va en milisegundos; nunca asumas 16 ms fijos. El cleanup va en `shutdown` o `destroy` con `function () {}` y contexto `this`.

## Comunicación con Vue y backend

- La oficina recibe estado inicial y eventos por la capa acordada (`src/game/systems/office-bridge.js`): expone `applyEvent` y emite selecciones con `this.game.events.emit`.
- Nombres de eventos y payload están en `src/shared/` o en la spec; no los inventes en la escena.
- `src/game/` no importa Vue, Pinia, `fetch` ni WebSocket del backend: solo recibe datos ya procesados. Al seleccionar un agente emite un evento con su id; la ficha la pinta Vue.

## Teclado y ratón

- Teclado: `this.input.keyboard.createCursorKeys()` o `addKeys('W,A,S,D,E')`; lee `isDown` o `Phaser.Input.Keyboard.JustDown(this.keys.E)` en `update`.
- No uses `window.addEventListener`; registra en Phaser y limpia en `shutdown`.
- Puntero: `sprite.setInteractive()` y `sprite.on('pointerdown', function (pointer) { this.bridge.selectAgent(sprite.getData('agentId')); }, this)`; no calcules colisiones a mano.
- Hover: `setInteractive({ useHandCursor: true })` y cambia solo cursor o contorno, sin crear objetos por frame.
- Los atajos no ejecutan acciones de negocio reservadas a Vue o al backend.

## Errores típicos

- Importar `phaser` en `src/client/` o desde un store de Pinia; registrar `keydown` global y olvidar quitarlo al salir de la escena.
- Emitir eventos con nombres literales sin constante compartida o arrancar con datos hardcodeados en vez del estado inicial del backend; reconstruir animaciones o texturas dentro de `update`.

## Criterios de calidad

- [ ] Una única función de creación y destrucción, invocada desde Vue sin importar Phaser allí.
- [ ] `preload`, `create` y `update` tienen responsabilidades separadas y los listeners se limpian al apagar la escena.
- [ ] Los eventos que cruzan a Vue/backend están definidos en la capa acordada, llevan payload mínimo (id, estado) y el código respeta `codigo-biel`.
