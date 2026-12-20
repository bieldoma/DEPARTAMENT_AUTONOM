---
name: phaser3
description: Cubre la oficina virtual en Phaser 3.90 dentro de src/game (configuración, escenas, input, render pixel-art y rendimiento); úsala al crear o modificar escenas, entidades o sistemas del canvas.
---

# Phaser 3 en la oficina virtual

## Objetivo

Implementar y revisar el juego Phaser 3.90 de AI Agency Office dentro de `src/game/` siguiendo el estilo del proyecto: JavaScript ES modules, código básico y pixel-art nítido.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/escenas-input.md](references/escenas-input.md) | Configurar `new Phaser.Game`, crear escenas, ciclo `create/update`, comunicar con Vue o el backend por la capa de eventos acordada y leer teclado/ratón. |
| [references/render-rendimiento.md](references/render-rendimiento.md) | Ajustar escalado pixel-art, cámara, límites de `update` y rendimiento; aislar Phaser de `src/client/`. |

## Reglas generales

- Phaser 3.90 solo se importa en `src/game/`. `src/client/` (Vue 3, Pinia) nunca importa Phaser ni toca el canvas directamente.
- Solo `agente-phaser` edita `src/game/`. Si hace falta tocar Vue, backend o `src/shared/`, devuelve el requisito al orquestador.
- Estructura de carpetas: `src/game/scenes/`, `src/game/entities/`, `src/game/systems/`, `src/game/utils/`.
- JavaScript sin TypeScript, `"type": "module"`, imports relativos con extensión `.js`.
- Reglas `codigo-biel`: nada de `.find`, spread `...`, `forEach` ni arrow functions; usar `for`, `function nombre() {}` y código básico.
- El estado de agentes, posiciones y eventos sale del backend; la oficina no inventa comportamiento aleatorio ni ejecuta agentes.
- Assets en `public/assets/` con rutas en minúsculas y guiones; textos visibles en catalán; identificadores en inglés con comentarios en español.
- Toda escena limpia sus listeners y temporizadores si se reinicia o se destruye.
- No añadas dependencias ni plugins fuera de Phaser sin aprobación.

## Errores típicos

- Importar Phaser desde componentes Vue o acceder a la instancia del juego fuera de `src/game/`.
- Crear más de una instancia de `Phaser.Game` al remontar el componente Vue o por recarga en caliente.
- Leer el teclado o hacer `fetch` dentro de `update` en cada frame.
- Usar arrow functions en callbacks de Phaser (`this` se pierde) o métodos prohibidos por `codigo-biel`.
- Escalar texturas con filtro suavizado y romper el pixel-art.
- Mezclar lógica de negocio del backend con render o movimiento.

## Criterios de calidad

- [ ] La configuración pixel-art es nítida a tamaño nativo y escalado entero.
- [ ] La escena se crea, arranca y destruye sin listeners ni instancias duplicadas.
- [ ] La comunicación Vue/backend pasa solo por la capa de eventos acordada.
- [ ] `update()` no reserva memoria, no hace red y mantiene el trabajo en milisegundos.
- [ ] El código respeta `codigo-biel` y la separación de `src/game/`.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
