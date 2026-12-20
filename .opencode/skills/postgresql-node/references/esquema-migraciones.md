# Esquema y migraciones

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Convenciones de nombres

- Tablas en plural y `snake_case`: `projects`, `tasks`, `agent_meetings`.
- Columnas en `snake_case`: `created_at`, `updated_at`, `project_id`, `owner_id`.
- PK estándar: `id BIGSERIAL PRIMARY KEY` (o `SERIAL` si el resto del proyecto lo usa; mantén el estilo existente).
- FK: `<tabla_singular>_id` con tipo igual al destino, siempre con `REFERENCES tabla(id) ON DELETE ...` explícito (`CASCADE` o `RESTRICT`).
- Booleanos con prefijo `is_`/`has_`; timestamps `TIMESTAMPTZ NOT NULL DEFAULT now()`.
- Estados como `TEXT` con `CHECK (status IN (...))` alineados con `src/shared/states.js`; no inventes valores duplicados.

## Plantilla de migración

Archivo `src/server/db/migrations/004_notes.sql`. Cada migración se aplica dentro de una transacción por el runner; incluye `IF NOT EXISTS` en índices.

```sql
CREATE TABLE IF NOT EXISTS notes (
  id BIGSERIAL PRIMARY KEY,
  project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  author_id BIGINT REFERENCES agents(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notes_project_id ON notes (project_id);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes (created_at DESC);
## Índices y restricciones

- Crea índice en toda columna FK usada en `JOIN` o `WHERE` (`project_id`, `agent_id`).
- Índice compuesto para filtros habituales: `(project_id, status)` antes que dos índices sueltos si el patrón es siempre ese.
- `UNIQUE` para claves naturales (`slug`, `email`); `UNIQUE (project_id, name)` cuando aplique.
- No añadas índices a ciegas: cada uno justifica una consulta real.

## Runner de migraciones

`src/server/db/migrate.js` lee la carpeta con `node:fs/promises`, ordena por nombre y aplica las pendientes.

```js
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.join(currentDir, 'migrations');

export async function runMigrations(pool) {
  await pool.query(
    'CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())'
  );
  const files = await readdir(migrationsDir);
  files.sort();
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    if (!file.endsWith('.sql')) {
      continue;
    }
    const existing = await pool.query('SELECT version FROM schema_migrations WHERE version = $1', [file]);
    if (existing.rows.length > 0) {
      continue;
    }
    const sql = await readFile(path.join(migrationsDir, file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [file]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
```

## Errores típicos

- Renumerar o reescribir una migración ya aplicada en `main`.
- Usar `TIMESTAMP` sin zona horaria o `VARCHAR` sin longitud innecesariamente.
- FK sin `ON DELETE` (por defecto `NO ACTION` puede romper borrados previstos).
- Ejecutar migraciones con `psql` a mano y desincronizar entornos.

## Calidad

- `npm run migrate` es idempotente: repetirlo no falla ni duplica datos; toda tabla nueva se refleja en la documentación del módulo si el plan lo pide.
