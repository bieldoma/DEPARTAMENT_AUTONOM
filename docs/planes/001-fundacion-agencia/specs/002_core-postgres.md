# T002 — Core: Express, configuración, PostgreSQL y migración 001

- Plan: 001-fundacion-agencia
- Tarea: T002
- Subagente: implementador

## Objetivo

Servidor Express con configuración por entorno, conexión a PostgreSQL, migraciones y el esquema inicial.

## Archivos

- `src/server/index.js`, `app.js`
- `src/server/config/env.js`, `config/database.js`
- `src/server/db/pool.js`, `db/migrate.js`, `db/migrations/001_init.sql`
- `src/server/shared/errors.js`, `http-error.js`, `async-handler.js`, `validate.js`
- `src/server/modules/core/core.routes.js`, `core.controller.js`

## Pasos

1. `config.js` lee `PORT` y `DATABASE_URL` de `process.env`.
2. `db.js`: pool de `pg`.
3. `migrate.js`: aplica los `.sql` de `migrations/` en orden y los registra en `schema_migrations` (idempotente).
4. `001_init.sql`: tablas `departments`, `agents`, `projects`, `tasks`, `approvals`, `conversations`, `messages`, `events`.
5. `app.js`: JSON, rutas `/api/...`, errores con `code` en inglés y `message` en catalán.
6. `GET /api/health` → `{ ok: true, db: "up" }` (o 503 con `db: "down"`).
7. `index.js`: migra, levanta HTTP en `PORT` y enlaza el WebSocket (T004).

## Criterio de aceptación

- Con PostgreSQL arrancado, `/api/health` responde 200 con `ok: true`.
- Ejecutar las migraciones dos veces no falla.

## Límites

- Sin login, sin pantallas. No escribir tests.
