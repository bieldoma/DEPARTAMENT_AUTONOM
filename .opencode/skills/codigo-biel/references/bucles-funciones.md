# Bucles y funciones

## Bucles for

Norma general: `for` clásico con índice y contador explícito.

```js
for (let i = 0; i < tasks.length; i += 1) {
  const task = tasks[i];
  processTask(task);
}
```

- `for...of` es válido cuando no necesitas índice, pero el estilo del proyecto prioriza el `for` con índice para mantener todo homogéneo.
- Recorrer hacia atrás al eliminar: `for (let i = list.length - 1; i >= 0; i -= 1)`.
- Recorrer claves de un objeto con `Object.keys(obj)` y `for` clásico.
- Acumular en un array nuevo con `push` dentro del bucle; no encadenes `map`/`filter` con arrows.

## Escritura de código

```js
function findProjectById(projects, id) {
  for (let i = 0; i < projects.length; i += 1) {
    if (projects[i].id === id) {
      return projects[i];
    }
  }
  return null;
}

function findProjectIndexById(projects, id) {
  for (let i = 0; i < projects.length; i += 1) {
    if (projects[i].id === id) {
      return i;
    }
  }
  return -1;
}
```

- Existe / todos / alguno: bucle con `if` + `return true` o `break` y `return false` al final.
- Búsqueda por clave única: objeto diccionario `const byId = {}` poblado con bucle; acceso directo `byId[id] || null`.
- Eliminar elemento: localiza índice con bucle y usa `splice(index, 1)` una sola vez.

## Funciones declaradas

- Siempre `function nombre() {}`; las exportadas: `export function nombre() {}`.
- Las fábricas (`createNotesRepository`) contienen funciones declaradas y las devuelven en un objeto: `return { list, create };`.
- Callbacks: declara la función con nombre y pásala por referencia.

```js
function onTimeout() {
  reconnect();
}

setTimeout(onTimeout, 1000);

function onMessage(raw) {
  handle(raw);
}

socket.on('message', onMessage);
```

- Funciones asíncronas: `async function load() {}`; captura errores con `try/catch/finally`.
- Sin parámetros rest ni `arguments` salvo caso justificado; pasa un objeto de opciones si necesitas muchos parámetros.

## Sin operadores ternarios

Prohibido `cond ? a : b` en cualquier forma (asignaciones, retornos, valores por defecto, plantillas Vue). Usa `if/else` o una función con retorno explícito.

```js
// Antes (prohibido)
const title = typeof input.title === 'string' ? input.title.trim() : '';
const priority = input.priority ? input.priority : 'medium';

// Después
let title = '';
if (typeof input.title === 'string') {
  title = input.title.trim();
}
let priority = 'medium';
if (typeof input.priority === 'string') {
  priority = input.priority;
}
```

- Para validar y devolver un valor: `if` con `return` temprano en lugar de ternario.
- Para valores por defecto: inicializa la variable con el valor por defecto y sobreescríbela dentro de un `if`.
- En plantillas Vue: usa `v-if`/`v-else` o un `computed` con `if/else`, nunca `{{ cond ? 'sí' : 'no' }}`.

## En Vue y tests

- En `<script setup>`: `function onClick() {}` y `@click="onClick"`.
- `computed` y `watch` reciben funciones declaradas: `computed(computeTotal)`, `watch(getId, onIdChange)`.
- En Vitest:

```js
import { test, expect } from 'vitest';

test('T010- crea una nota vàlida', async function testCreateNote() {
  const result = validateNoteInput({ title: 'Hola' });
  expect(result.valid).toBe(true);
});
```

## Errores típicos

- `callback` anónimo o flecha dentro de `setTimeout`, `addEventListener`, `socket.on`, `then`.
- Usar índice `i` con `var` (closure) en lugar de `let`.
- Olvidar `return null` al final de una búsqueda y devolver `undefined` implícito.
- Recorrer con `for (const x of list)` y mutar el array durante la iteración.
- Delegar en `Array.prototype.find` "porque es más corto".
- Resolver un valor por defecto o una asignación condicional con `? :` en vez de `if/else`.
