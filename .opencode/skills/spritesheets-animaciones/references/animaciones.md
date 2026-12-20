# Animaciones en Phaser

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Registro único de animaciones

Registra todas las animaciones después de cargar los assets (en `create()` o en una escena de arranque) y antes de crear sprites que las reproduzcan.

```js
// src/game/systems/character-animations.js
var DIRECTIONS = ['down', 'left', 'right', 'up'];

export function createCharacterAnimations(scene, character, anims, frameRate) {
  for (var a = 0; a < anims.length; a += 1) {
    var animName = anims[a];
    for (var d = 0; d < DIRECTIONS.length; d += 1) {
      var key = character + '-' + animName + '-' + DIRECTIONS[d];
      if (scene.anims.exists(key)) {
        continue;
      }
      scene.anims.create({
        key: key,
        frames: scene.anims.generateFrameNumbers(character + '-' + animName, { start: d * 4, end: d * 4 + 3 }),
        frameRate: frameRate[animName] || 6,
        repeat: -1
      });
    }
  }
}
```

- `generateFrameNumbers` usa índices globales de la hoja; con 4 frames por fila: fila 0 = 0–3, fila 1 = 4–7, fila 2 = 8–11, fila 3 = 12–15.
- Si usas atlas JSON con nombres, construye el array de frames en un `for` y pasa `frames: frames` a `anims.create`.
- `scene.anims.exists(key)` evita el aviso de clave duplicada al reiniciar escena; todos los personajes usan la misma función.

## Reproducir según estado y dirección

```js
export function playCharacterAnim(sprite, character, anim, direction, ignoreIfPlaying) {
  var key = character + '-' + anim + '-' + direction;
  if (!sprite.anims || (sprite.anims.getName() === key && (ignoreIfPlaying || sprite.anims.isPlaying))) {
    return;
  }
  sprite.play(key, ignoreIfPlaying);
}
```

- Llama a `playCharacterAnim` solo cuando cambie el estado o la dirección, no en cada frame.
- Para elegir dirección a partir de un vector: si `Math.abs(dx) >= Math.abs(dy)`, usa `right` si `dx > 0` o `left` si `dx < 0`; en otro caso `down` si `dy > 0` o `up` si `dy < 0`. Quieto conserva la última dirección.
- Nombres de estado documentados: `idle`, `walk`, `run`, `talk`, `typing`, `greet`, `celebrate`, `sleep`, `interact`; si falta una animación, cae a `idle` de la misma dirección.

## frameRate y repeat

| Tipo | frameRate | repeat | Ejemplos |
| --- | --- | --- | --- |
| Reposo / respirar | 4–6 | -1 | `idle`, `sleep` |
| Caminar | 8–10 | -1 | `walk` |
| Correr | 12 | -1 | `run` |
| Hablar / typing | 6–8 | -1 (mientras dure) | `talk`, `typing` |
| Saludo / celebración / interacción | 8–10 | 0 | `greet`, `celebrate`, `interact` |

- No escales `timeScale` para "arreglar" fps; ajusta `frameRate` en la definición.
- Animaciones de una sola vez: `repeat: 0` y vuelve al estado base cuando termine:

```js
sprite.once('animationcomplete', function (finished) {
  if (finished.key === greetKey) {
    playCharacterAnim(sprite, character, 'idle', direction, false);
  }
});
```

## Tamaño, pivote y cuerpo de físicas

- Crea el sprite con `this.add.sprite(x, y, sheetKey, 0)` y `setOrigin(0.5, 1)` para que la posición sea la base de los pies.
- Para un frame de 32×48 con cuerpo de pies de 16×12: `sprite.body.setSize(16, 12); sprite.body.setOffset(8, 36);`.
- El offset del cuerpo arcade se mide desde la esquina superior izquierda del frame, no desde el origen.
- `setDepth(sprite.y)` tras mover ordena delante/detrás de muebles; `setScale` solo con enteros.

## Errores típicos

- Llamar a `anims.create` dentro de `update()` o por cada sprite: animaciones duplicadas o error de clave.
- Llamar a `sprite.play(key)` sin condición cada frame: la animación se reinicia y se ve congelada; calcular `start/end` con la fila equivocada reproduce la dirección contraria.
- Registrar `animationcomplete` varias veces sin `once`: callbacks acumulados. Pivote en el centro: el personaje "flota" o se incrusta en el suelo.

## Criterios de calidad

- [ ] Cada par personaje/animación/dirección tiene una clave registrada una sola vez y no se reinicia si ya está activa.
- [ ] Las animaciones de una sola vez vuelven al estado base al terminar.
- [ ] `origin(0.5, 1)`, cuerpo de físicas y `depth` son coherentes con el escenario.
- [ ] El código respeta `codigo-biel` y vive en `src/game/`.
