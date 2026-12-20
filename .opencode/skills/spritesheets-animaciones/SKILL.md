---
name: spritesheets-animaciones
description: Define el formato de spritesheets pixel-art (cuadrícula, filas por dirección, atlas y márgenes) y las animaciones de Phaser 3.90 con this.anims.create/play; úsala al preparar o cargar sprites de personajes de la oficina.
---

# Spritesheets y animaciones

## Objetivo

Producir y consumir hojas de sprites coherentes con Phaser 3.90 para los personajes de la oficina virtual: frames uniformes, direcciones estables, animaciones por estado y sin artefactos de corte.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/spritesheets.md](references/spritesheets.md) | Diseñar o revisar una hoja de sprites, nombrar frames, generar el JSON de atlas o corregir cortes y bleed. |
| [references/animaciones.md](references/animaciones.md) | Registrar animaciones en Phaser, cambiar de animación según estado y dirección, ajustar fps, repeat y pivote. |

## Reglas generales

- Hoja de referencia del proyecto: 4 direcciones × 4 frames por animación. Filas en orden fijo `down`, `left`, `right`, `up`; columnas = frames de izquierda a derecha.
- Un personaje puede tener una hoja por animación (`ceo-idle.png`, `ceo-walk.png`) o un atlas por personaje; elige una convención y mantenla en todo `public/assets/sprites/`.
- Todos los frames de una hoja miden lo mismo en ancho y alto, con la misma línea de suelo (pies) y el mismo pivote lógico.
- Nombres de archivo en minúsculas con guiones: `<personaje>-<animacion>.png`. Claves de frame y animación en inglés: `<personaje>-<animacion>-<direccion>-<n>` y `<personaje>-<animacion>-<direccion>`.
- Estado y dirección son datos que vienen de la oficina; la animación se deriva de ellos, nunca al azar.
- Crea las animaciones una sola vez por ejecución del juego (en `create()` o escena de arranque) y comprueba `this.anims.exists(key)` antes.
- Respeta `codigo-biel` en el código de Phaser: `for` clásico y `function nombre() {}`; nada de `.find`, spread, `forEach` ni arrow functions.
- La generación de imágenes corresponde a `agente-comfy`; el código de carga y reproducción, a `agente-phaser`.

## Errores típicos

- Hojas cuyas dimensiones no son múltiplo exacto de `frameWidth × frameHeight`.
- Filas de dirección en orden distinto en cada personaje o documentadas solo de palabra.
- Reiniciar la animación en cada `update()` y congelar el personaje en el frame 0.
- Registrar la misma animación varias veces o tras cada cambio de estado.
- Recortar frames con `trim` y desalinear el pivote o el cuerpo de físicas.
- Bordes con halo semitransparente por escalado o fondo no transparente.

## Criterios de calidad

- [ ] La hoja se corta sin bleed y sin frames parciales en las cuatro direcciones.
- [ ] Tamaño de frame, pies y pivote son constantes en todas las animaciones del personaje.
- [ ] Cada estado/dirección tiene su animación registrada una vez y se reproduce por clave.
- [ ] Los fps y el `repeat` corresponden al tipo de ciclo (bucle o única vez).
- [ ] El código cumple `codigo-biel` y no importa Phaser fuera de `src/game/`.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
