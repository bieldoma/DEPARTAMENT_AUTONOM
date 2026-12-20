# Estructura por capas

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Flujo de una petición

`app.js` monta `router` → `routes` asigna método y ruta → `controller` lee `req` → `service` aplica lógica → `repository` ejecuta SQL → `model` aporta validación y constantes.

## Responsabilidades

| Capa | Archivo típico | Sí hace | No hace |
| --- | --- | --- | --- |
| Model | `note.model.js` | Constantes, estados válidos, funciones puras de validación y normalización. | SQL, acceder a `req`/`res`, lanzar errores HTTP. |
| Repository | `notes.repository.js` | Consultas SQL parametrizadas con `pool` o `client` inyectado; mapear filas a objetos planos. | Reglas de negocio, validar entradas, formatear respuestas HTTP. |
| Service | `notes.service.js` | Orquesta validación + repositorio, transacciones, lanza `HttpError`, emite eventos al `bus`. | Conocer `req`/`res`, escribir SQL, montar rutas. |
| Controller | `notes.controller.js` | Extrae datos de `req`, llama al service, elige estado HTTP y cuerpo `{ data }` o `{ error }`. | SQL, lógica de negocio, `try/catch` (lo envuelve `asyncHandler`). |
| Routes | `notes.routes.js` | Define `Router()`, métodos, rutas y middleware de autenticación. | Cualquier procesamiento de datos. |

## Inyección de dependencias

Cada capa expone una función fábrica que recibe sus dependencias y devuelve funciones declaradas dentro:

```js
export function createNotesRepository(pool) {
  async function list() {
    const result = await pool.query('SELECT id, title FROM notes ORDER BY id');
    return result.rows;
  }

  async function create(note) {
    const result = await pool.query(
      'INSERT INTO notes (title, priority) VALUES ($1, $2) RETURNING id, title, priority',
      [note.title, note.priority]
    );
    return result.rows[0];
  }

  return { list, create };
}
```

- El `pool` real llega desde `src/server/db/pool.js` en el cableado del módulo; en tests se pasa un doble o un `client` en transacción.
- El `bus` de eventos es opcional en tests: si existe, se llama; si no, se omite con un `if`.
- El cableado vive en el módulo (`createNotesModule(pool, bus)`) y devuelve `{ router, service }` para poder testear el service sin HTTP.

## Qué no hacer

- Nada de `import { pool } from '../../db/pool.js'` dentro de `notes.repository.js`: rompe la inyección y las transacciones.
- Nada de consultas SQL construidas con concatenación de strings.
- Nada de `req` pasado al service: el controller extrae `req.params.id`, `req.body` y `req.user` y los pasa como argumentos.
- Nada de lógica de negocio en rutas o en el modelo de datos.
- Nada de estado global mutable en el módulo; los datos viven en PostgreSQL.

## Criterio de capa correcta

Si dudas dónde va un cambio, pregunta: ¿habla SQL? repository. ¿Es una regla del negocio? service. ¿Es validar forma de datos? model. ¿Es traducir HTTP? controller. ¿Es una ruta? routes.
