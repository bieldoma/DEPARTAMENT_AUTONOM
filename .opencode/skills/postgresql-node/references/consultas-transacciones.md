# Consultas y transacciones

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Pool de pg

`src/server/db/pool.js` crea un único `Pool` con la configuración de `config/env.js`. No crees pools nuevos por módulo.

```js
import pg from 'pg';
import { env } from '../config/env.js';

export const pool = new pg.Pool({
  connectionString: env.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30000,
});
pool.on('error', function onPoolError(error) {
  console.error('Error inesperat al pool de PostgreSQL:', error.message);
});
```

Cierra el pool en el apagado (`SIGINT`/`SIGTERM`) con `await pool.end()` cuando HTTP y WebSockets ya no aceptan trabajo.

## Consultas parametrizadas

Siempre `$1`, `$2`…; nunca concatenes ni interpoles valores. Para el orden usa lista blanca con bucle `for`.

```js
const SORT_COLUMNS = ['created_at', 'title'];

export function buildOrderClause(rawSort) {
  let column = 'created_at';
  for (let i = 0; i < SORT_COLUMNS.length; i += 1) {
    if (SORT_COLUMNS[i] === rawSort) { column = SORT_COLUMNS[i]; break; }
  }
  return ' ORDER BY ' + column + ' DESC';
}

async function listByProject(projectId, status) {
  const result = await pool.query(
    'SELECT id, title, status FROM tasks WHERE project_id = $1 AND status = $2 ORDER BY created_at DESC',
    [projectId, status]
  );
  return result.rows;
}
```

- Para listas `IN` usa `UNNEST($1::bigint[])` con un array; no generes `$1, $2, $3` dinámicamente.
- Inserciones o actualizaciones en lote: bucle dentro de una transacción; sin spread de parámetros.
- Devuelve solo columnas necesarias y usa `RETURNING` para el registro creado o actualizado.

## Transacciones

Patrón obligatorio con `pool.connect()`, `COMMIT`, `ROLLBACK` y `release()` en `finally`.

```js
export async function withTransaction(pool, work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      // shortcut: si el ROLLBACK falla, se propaga el error original; revisar si los fallos de conexión son recurrentes
      console.error('Error controlat en fer ROLLBACK:', rollbackError.message);
    }
    throw error;
  } finally {
    client.release();
  }
}
```

- Pasa el `client` (no el `pool`) a todas las funciones del repository que participan en la transacción.
- La función `work` se declara con nombre y es `async`; lanza para forzar `ROLLBACK`.
- No hagas llamadas de red, WebSocket ni procesos externos dentro de la transacción si se puede evitar.

## Errores de PostgreSQL

- `23505` (unique): `throw new HttpError(409, 'CONFLICT', 'Aquest registre ja existeix.')`.
- `23503` (foreign key): `throw new HttpError(400, 'INVALID_REFERENCE', 'El recurs relacionat no existeix.')`.
- `22P02` (id no numérico): `throw new HttpError(400, 'VALIDATION_ERROR', 'L\'identificador no és vàlid.')`.
- Registra `error.code` y `error.message` en logs internos; nunca devuelvas `error.detail` al cliente; haz siempre `await` de `pool.query`.
## Errores típicos

- Olvidar `await` en `COMMIT` o liberar el cliente antes de terminar; lanzar dentro del `try` sin `catch` y dejar la transacción abierta; reutilizar un `client` liberado.
- Concatenar `LIMIT` u `ORDER BY` desde query params sin lista blanca.
