---
name: postgresql-node
description: Reglas de PostgreSQL 17 con pg en Node.js 24: migraciones SQL versionadas, esquema, consultas parametrizadas, transacciones y cierre del pool; úsala al tocar src/server/db, repositories o cualquier SQL del backend.
---

# PostgreSQL con Node.js

## Objetivo

Usar PostgreSQL 17 como única persistencia desde el sprint 1, con `pg`, JavaScript ESM y `codigo-biel`. Todo acceso a datos pasa por repositorios con consultas parametrizadas y transacciones correctas.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/esquema-migraciones.md](references/esquema-migraciones.md) | Al crear tablas, índices, claves foráneas o añadir una migración SQL versionada. |
| [references/consultas-transacciones.md](references/consultas-transacciones.md) | Al escribir consultas con `pool`, transacciones `BEGIN/COMMIT/ROLLBACK`, mapear errores de PostgreSQL o cerrar el pool. |

## Reglas generales

- Configuración de conexión en `src/server/config/env.js` (variables de entorno `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` o `DATABASE_URL`); secretos solo en `.env`, nunca en código ni logs.
- Pool único en `src/server/db/pool.js`; los repositorios lo reciben por parámetro.
- Migraciones en `src/server/db/migrations/NNN_nombre.sql`, orden secuencial, una vez aplicadas no se editan.
- Toda consulta usa parámetros posicionales `$1`, `$2`. Prohibido concatenar o interpolar valores en SQL.
- Transacciones con `client = await pool.connect()`, `BEGIN`, `COMMIT`, `ROLLBACK` en el `catch` y `client.release()` en `finally`.
- Errores de PostgreSQL se traducen en el service/repository a `HttpError`; nunca se devuelve SQL ni `error.detail` al cliente.
- Cumple `codigo-biel`: `function nombre() {}`, bucles `for`, sin `.find`, sin spread, sin `forEach`, sin arrows. Los imports de Node llevan `node:`.

## Errores típicos

- Construir SQL con template strings y datos del usuario (SQL injection).
- Olvidar `client.release()` o hacer `commit` sin `try/catch` y dejar la conexión colgada.
- Usar `pool.query` dentro de una transacción en vez del `client` conectado.
- Editar una migración ya aplicada o cambiar el orden/numeración.
- No crear índices en columnas de clave foránea o en columnas de filtro frecuente.
- Cerrar el pool en mitad de una petición o no cerrarlo en el apagado.

## Criterios de calidad

- Cada migración es idempotente en su ejecución, pequeña y tiene un propósito claro; el runner aplica solo las pendientes y las registra en `schema_migrations`.
- Toda tabla nueva tiene PK, `NOT NULL` donde corresponda, FK con `ON DELETE` explícito, `created_at` y restricciones `CHECK` para estados.
- Los tests de integración usan PostgreSQL real y limpian o aislan sus datos; no mocks de SQL.
- Las consultas de lista no generan N+1 y tienen índice que las respalda.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
