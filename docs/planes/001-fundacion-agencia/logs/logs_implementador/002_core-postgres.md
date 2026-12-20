# 002 — Core: Express, configuración, PostgreSQL y migración 001

- Plan: 001-fundacion-agencia
- Tarea: T002
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se sustituyó el servidor mínimo de T001 por el core real: configuración por entorno, pool de `pg`, runner de migraciones idempotente con `schema_migrations`, el esquema inicial de ocho tablas, errores HTTP centralizados y `GET /api/health`. `index.js` aplica las migraciones antes de levantar HTTP y cierra el pool al apagarse; si las migraciones fallan, el servidor arranca igual para que `/api/health` pueda responder 503 con `db: "down"`.

## Por qué

`process.loadEnvFile()` permite usar `.env` sin añadir `dotenv`; si no hay archivo (por ejemplo en CI), se leen las variables ya presentes y no se escribe ninguna credencial en código. Se mantuvieron `config/env.js` y `config/database.js` porque la lista de archivos de la spec manda; `database.js` concentra las opciones del pool y añade `connectionString` solo si `DATABASE_URL` existe, para no romper el fallback estándar de `pg` (`PGHOST`, `PGUSER`, …).

Los archivos indicados por el encargo (`estructura.md`, `estructura-sprints.md` y `plan.md`) no detallan columnas, así que las de `001_init.sql` se derivaron de los campos documentados en los módulos `agents`, `projects`, `approvals`, `messages` y `orchestration`: responsables y participantes, tareas y subtareas con dependencias (`depends_on BIGINT[]`, al ser solo ocho tablas), trazabilidad (`assigned_by`, `validated_by`, `result`), contexto de autorizaciones y payload de eventos. Los estados con lista cerrada solo se restringieron donde la documentación los enumera (tipos y estados de agente, estados de autorización); proyectos y tareas quedan como `TEXT` para no fijar valores que `states.js` aún no define. No se creó `src/shared/` porque T002 no lo incluye.

No se cableó el WebSocket: el paso 7 de la spec lo aplaza a T004. No se escribieron tests, según el límite de la spec. Se comprobó con un script desechable fuera del repo (borrado al terminar), no con tests del proyecto.

## Archivos

- creado: `src/server/config/env.js`
- creado: `src/server/config/database.js`
- creado: `src/server/db/pool.js`
- creado: `src/server/db/migrate.js`
- creado: `src/server/db/migrations/001_init.sql`
- creado: `src/server/shared/http-error.js`
- creado: `src/server/shared/async-handler.js`
- creado: `src/server/shared/errors.js`
- creado: `src/server/shared/validate.js`
- creado: `src/server/modules/core/core.controller.js`
- creado: `src/server/modules/core/core.routes.js`
- creado: `src/server/app.js`
- modificado: `src/server/index.js`
- creado: `docs/planes/001-fundacion-agencia/logs/logs_implementador/002_core-postgres.md`
- leído: spec T002, `plan.md` del plan, `AGENTS.md`, `workflow.md`, `estructura.md`, `estructura-sprint-1.md`, `estructura-sprints.md`, `plan.md` base, módulos `core`, `agents`, `projects`, `approvals`, `messages`, `orchestration`, `package.json`, `.env.example`, `index.js` de T001; referencias de `codigo-biel`, `arquitectura-express-modular`, `postgresql-node` y `git-flow-plan`

## Resultado

Criterio de aceptación: cumplido. `node --check` pasó en los trece archivos JavaScript nuevos o modificados; no hay arrows, spread, `forEach`, `find`, `require` ni ternarios en el código escrito. Se arrancó PostgreSQL 17 en Docker (`agency-pg`, credenciales de `.env.example`) y se verificó: `runMigrations(pool)` ejecutada dos veces sin error, con una sola fila en `schema_migrations`; las ocho tablas previstas más `schema_migrations` presentes; `GET /api/health` → 200 `{"ok":true,"db":"up"}`; con una BD simulada caída → 503 `{"ok":false,"db":"down"}`; ruta inexistente → 404 con `{ code: 'NOT_FOUND', message: 'El recurs no existeix.' }`. Arrancando el `index.js` real con `DATABASE_URL` y `PORT=3010`, `/api/health` devolvió 200 con el mismo cuerpo y sin errores en stderr.

## Problemas y pendientes

T004 debe enlazar el bus y el WebSocket en `index.js` y crear `src/server/realtime/`; T003–T008 deben comprobar que las columnas de `001_init.sql` cubren sus necesidades y, si falta alguna, proponer una migración `002` en su propia tarea en vez de reescribir la `001` ya aplicada. Los tests de backend y Playwright los escribe T010. El orquestador dejó sin commitear `docs/planes/001-fundacion-agencia/plan.md` y su log `logs_orquestador/001_t001-estructura-proyecto.md`; no se tocaron ni se incluyeron en el commit de esta tarea. El contenedor `agency-pg` quedó arrancado en `localhost:5432` para las tareas y tests siguientes.
