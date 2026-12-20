# Prohibiciones y ejemplos antes/después

## Tabla de alternativas

| Prohibido | Alternativa correcta |
| --- | --- |
| `list.find(fn)` | `for` con `if` y `return`, o `return null` al final |
| `list.forEach(fn)` | `for (let i = 0; i < list.length; i += 1)` |
| `{ ...obj, clave: valor }` | Copiar claves con bucle `Object.keys` y asignar la nueva, o `Object.assign({}, obj, { clave: valor })` |
| `[...list, nuevo]` | `const copia = list.slice(); copia.push(nuevo);` |
| `[...a, ...b]` | Bucle que hace `push` de `a` y luego de `b` |
| `fn(...args)` | Parámetros explícitos o `fn.apply(null, args)` si de verdad es dinámico |
| `function f(...rest)` | Parámetros explícitos o un array/objeto como argumento |
| `x => x.id` | `function getId(x) { return x.id; }` |
| `list.map(x => ...)` | Bucle `for` con `push` a un array nuevo |
| `promise.then(() => ...)` | `async/await` dentro de `try/catch` |
| `@click="() => cerrar()"` en Vue | `function cerrar() {}` y `@click="cerrar"` |
| `cond ? a : b` | `let valor; if (cond) { valor = a; } else { valor = b; }` o `if` con `return` |
| `{{ cond ? 'sí' : 'no' }}` en Vue | `v-if`/`v-else` o `computed` con `if/else` |

## Clonar objeto sin spread

```js
// Antes (prohibido)
const updated = { ...project, status: 'done' };

// Después
function withStatus(project, status) {
  const updated = {};
  const keys = Object.keys(project);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    updated[key] = project[key];
  }
  updated.status = status;
  return updated;
}
```

Alternativa compacta válida: `const updated = Object.assign({}, project, { status: 'done' });`.

## Clonar o concatenar arrays sin spread

```js
// Antes (prohibido)
const copy = [...items];
const all = [...first, ...second];

// Después
const copy = items.slice();
const all = first.concat(second);
```

## Buscar sin .find

```js
// Antes (prohibido)
const agent = agents.find(function (item) {
  return item.id === agentId;
});

// Después
function findAgentById(agents, agentId) {
  for (let i = 0; i < agents.length; i += 1) {
    if (agents[i].id === agentId) {
      return agents[i];
    }
  }
  return null;
}
```

## Iterar sin forEach y sin arrow

```js
// Antes (prohibido)
projects.forEach(project => {
  emitUpdate(project);
});

// Después
function emitProjectUpdates(projects) {
  for (let i = 0; i < projects.length; i += 1) {
    emitUpdate(projects[i]);
  }
}
```
## Valor por defecto sin ternario

```js
// Antes (prohibido)
const priority = typeof input.priority === 'string' ? input.priority : 'medium';

// Después
let priority = 'medium';
if (typeof input.priority === 'string') {
  priority = input.priority;
}
```

## Revisión rápida

1. Busca en el diff `=>`, `...`, `.forEach(`, `.find(`, `require(` y ternarios (`? :`, con cuidado de no confundir `?.` ni `??`); reescribe toda coincidencia en código nuevo (no en comentarios ni cadenas) con la tabla.
2. Ejecuta `node --check` en archivos tocados y el test de la tarea; en Vue, revisa también la plantilla buscando arrows.
3. Documentación y mensajes en español; la interfaz y errores visibles en catalán no cambian por esta regla.
