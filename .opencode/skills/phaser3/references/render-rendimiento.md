# Render pixel-art, cámara y rendimiento

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Configuración pixel-art

- `pixelArt: true` en la configuración del juego: desactiva el suavizado de texturas y activa el render nítido.
- `roundPixels: true`: evita posiciones subpíxel en sprites y texto.
- No uses `antialias: true` ni filtros lineales en pixel-art. No apliques `setScale()` con valores fraccionarios a sprites: usa zoom entero.
- Escalado de pantalla: `Phaser.Scale.FIT` con `autoCenter` para mantener 16:9; si el aspecto se deforma, ajusta el contenedor CSS en Vue, no las texturas.
- Los assets se dibujan a su tamaño lógico (por ejemplo 32×48). Si necesitas más tamaño, sube la cámara con zoom entero o dibuja el asset a doble píxel, nunca interpoles.
- Texto: fuentes pixel o bitmap; `setResolution()` solo si la fuente lo requiere; alinea con `Math.round`.
- No crees varias cámaras si una con bounds y follow cubre la oficina; cada cámara extra duplica render.

## Cámara

```js
// En create(), tras crear el mapa y el jugador
var cam = this.cameras.main;
cam.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
cam.setZoom(2);
cam.setRoundPixels(true);
cam.startFollow(this.ceo, true, 0.1, 0.1);
cam.setDeadzone(48, 32);
```

- `setBounds` con el tamaño en píxeles del mapa evita ver el vacío fuera de la oficina.
- `setZoom(2)` (o 1, 3) mantiene píxeles enteros; evita `1.5`.
- `startFollow(objeto, true, lerpX, lerpY)` con `roundPixels` evita temblor.
- Para vista fija por departamento: `cam.centerOn(x, y)` o `cam.pan(x, y, duracion, ease, true)` y bloquea el seguimiento.

## Orden de dibujo

- Usa `sprite.setDepth(sprite.y)` para que un personaje con `origin(0.5, 1)` se oculte detrás de muebles más cercanos.
- Capas del mapa: `ground` en depth 0, muebles y decor con depth basado en su base, personajes con depth `y`, `overhead` (tejados, ramas) por encima con `setDepth(10000)`.
- Si una capa tapa siempre, asígnale un depth fijo mayor que el máximo `y` del mapa.

## Límites de update()

Presupuesto orientativo: 1–2 ms por frame para toda la lógica de la oficina.

- No crees objetos, arrays, strings ni cierres dentro de `update()`; reutiliza propiedades de la escena.
- No llames a `fetch`, WebSocket, `this.load`, `this.anims.create` ni `console.log` en `update()`.
- No recorras todos los agentes si no hay cambios: aplica eventos en cola desde el bridge y marca solo los sucios.
- Mueve la lógica pesada (búsqueda de ruta, cálculo de asientos) a eventos puntuales o temporizador con `this.time.addEvent`.
- Actualiza paneles de texto como mucho cada 100–250 ms, no cada frame.
- Ejemplo con `codigo-biel`:

```js
// src/game/systems/office-bridge.js
export function createOfficeBridge(scene) {
  var pending = [];
  return {
    enqueue: function (event) {
      pending.push(event);
    },
    applyPending: function () {
      for (var i = 0; i < pending.length; i += 1) {
        applyEvent(scene, pending[i]);
      }
      pending.length = 0;
    },
    destroy: function () {
      pending.length = 0;
    }
  };
}
```

## Rendimiento de render

- Usa spritesheets y atlas, grupos (`this.add.group({ maxSize: N })`) o pool propio para subagentes que entran y salen: menos dibujadas y sin crear/destruir en cada evento.
- Evita `Graphics` redibujado cada frame; si es estático, dibújalo una vez y conviértelo en textura o usa tilemap. Limita las capas a las necesarias y oculta las de colisiones.
- No uses partículas ni tweens masivos por agente; solo efectos pedidos en la spec.
- Mide con el inspector de rendimiento y el contador de FPS de Phaser en desarrollo; no dejes `debug: true` de Física en producción.

## Aislamiento de src/client/

- `src/client/` monta un `<div id="office-canvas">` y, como mucho, un módulo puente de `src/game/` que expone `createOfficeGame`, `destroy` y el envío de eventos; nunca importa Phaser ni extiende `Phaser.Scene`. La UI y el canvas comparten solo el contrato de eventos acordado.

## Errores típicos

- Zoom fraccional o escalado con suavizado: sprites borrosos o con píxeles de distinto grosor.
- `setBounds` de cámara sin `physics.world.setBounds`: el personaje se sale del mapa; mover con `setPosition` sin redondear vibra.
- Crear y destruir sprites de subagentes en cada evento sin pool; dejar varias instancias de `Phaser.Game` vivas tras remontar Vue.

## Criterios de calidad

- [ ] `pixelArt` y `roundPixels` activos; zoom entero y sin filtros suavizados.
- [ ] Cámara y mundo comparten los mismos límites del mapa.
- [ ] `update()` no reserva memoria, no hace red y respeta el presupuesto; sin sprites de prueba ni debug visibles.
- [ ] `src/client/` no importa Phaser en ningún archivo.
