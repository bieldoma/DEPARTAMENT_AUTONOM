---
name: codigo-biel
description: Reglas obligatorias de sintaxis JavaScript del proyecto (ESM con type module, imports node:, bucles for, funciones declaradas y prohibición de .find, spread, forEach y arrow functions); úsala al escribir, revisar o corregir cualquier archivo JS, script de Vue o test.
---

# CodigoBiel

## Objetivo

Aplicar el estándar de programación del proyecto en todo JavaScript: backend, frontend, scripts de componentes `.vue`, tests, configuraciones y scripts auxiliares. Son reglas de sintaxis y estilo dentro de la estructura ya definida; no cambian la arquitectura.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/modulos-imports.md](references/modulos-imports.md) | Al configurar `package.json`, importar módulos de Node o módulos locales, o dudar entre ESM y CommonJS. |
| [references/bucles-funciones.md](references/bucles-funciones.md) | Al escribir bucles, búsquedas en arrays, funciones, callbacks, tests o composables. |
| [references/prohibiciones-ejemplos.md](references/prohibiciones-ejemplos.md) | Al convertir código con `.find`, spread, `forEach` o arrows, o al revisar un diff antes de entregar. |

## Reglas generales

1. `package.json` con `"type": "module"`; todo import/export es ESM. Prohibido `require` y `module.exports`.
2. Los módulos integrados de Node se importan con prefijo `node:`: `import { readFile } from 'node:fs/promises'`, `import path from 'node:path'`.
3. Prohibido `.find` (y búsquedas equivalentes con arrow): se busca con un bucle `for` y `if`/`break` o `return`.
4. Prohibido el spread/rest `...`: nada de `{ ...obj }`, `[...arr]`, `fn(...args)` ni parámetros rest. Se clona con bucles u `Object.assign({}, obj)` y `arr.slice()`, y se pasan argumentos de forma explícita.
5. Prohibido `forEach`: se itera con bucle `for`.
6. Prohibidas las arrow functions `=>`: funciones con declaración `function nombre() {}`. Los callbacks se declaran como funciones con nombre y se pasan por referencia.
7. Prohibido el operador ternario (`cond ? a : b`): usar `if/else` o una función con retorno explícito. Tampoco se admite en plantillas Vue ni para valores por defecto.
8. Código básico y legible; sin abstracciones innecesarias ni helpers "para luego". Una línea clara gana a una cadena de métodos.
9. Las reglas aplican igual a `<script setup>` de Vue, stores, servicios, tests Vitest y scripts de configuración.
10. Comentarios en español; identificadores en inglés.

## Errores típicos

- `items.find(item => item.id === id)` o `items.find(function (item) { ... })` (aunque no use arrow, `.find` está prohibido).
- `const copia = { ...proyecto, estado: 'done' }` o `const lista = [...items, nuevo]`.
- `clientes.forEach(function (c) { ... })`.
- `setTimeout(() => ..., 1000)`, `list.map(x => x.id)`, `promise.then(() => ...)`.
- `import fs from 'fs'` sin `node:` o `const path = require('path')`.
- Ocultar un arrow dentro de `computed`, `watch` o `@click` en un `.vue`.
- Usar rest `function sum(...nums)` creyendo que no es spread.
- Operador ternario `cond ? a : b`, aunque sea una asignación corta o un valor por defecto.

## Criterios de calidad

- En el diff no aparecen `=>`, `...`, `.forEach(`, `.find(` ni operadores ternarios (`? :`) en código nuevo (salvo en textos de documentación o cadenas).
- `node --check <archivo>` pasa y los tests de la tarea pasan.
- Las búsquedas devuelven `null` o `-1` de forma explícita y predecible.
- El código se entiende sin conocer patrones funcionales avanzados; un desarrollador junior puede seguirlo línea a línea.
