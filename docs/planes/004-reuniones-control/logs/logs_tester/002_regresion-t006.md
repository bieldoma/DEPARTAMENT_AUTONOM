# 002 — Regresión de T006: PATCH con id de otro proyecto

- Plan: 004-reuniones-control
- Tarea: T006 (verificación dentro de T008)
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-21
- Intento: 2 de 2

## Qué se hizo

Se añadió en `tests/backend/deliverables.test.js` el test `T006-retorna 404 i no modifica el document ni el lliurable d'un altre projecte`: crea dos proyectos A y B, un documento (pasado antes a `in_review` por la ruta de A) y un entregable en A; hace `PATCH` del documento con `{ status: 'validated', title: 'Títol canviat' }` por la ruta de B y `PATCH` del entregable con `{ status: 'delivered', title: 'Títol canviat' }` por la ruta de B; comprueba 404 y el cuerpo de error de cada uno; y relee las listas de A para verificar que el documento sigue en `in_review`, sin `validatedBy` y con su título, y que el entregable sigue en `draft` con su título.

Se ejecutó la suite completa de backend en una BD nueva (`agency_t006_reg_test`), siguiendo el estilo del archivo (funciones con `function`, sin `=>`, `...`, `.find`, `forEach` ni ternarios).

## Por qué

El test anterior de T006 ya comprobaba el 404 del `PATCH` de un documento por la ruta de otro proyecto, pero no que la fila quedara intacta ni cubría el entregable. La corrección de T006 (`2f407bb`) mueve el filtro de `project_id` al `WHERE` del `UPDATE`; esta aserción detecta una regresión que actualice la fila antes de devolver 404.

## Archivos

- modificado: `tests/backend/deliverables.test.js`
- creado: `docs/planes/004-reuniones-control/logs/logs_tester/002_regresion-t006.md`
- leído: `tests/backend/deliverables.test.js`, `docs/informacion_proyecto/workflow.md`, `docs/planes/004-reuniones-control/logs/logs_tester/001_tests-sprint-4.md`, `git show 2f407bb`, skills `codigo-biel` y `vitest`.

## Resultado

Criterio de aceptación: **cumplido**. El test nuevo pasa y la suite completa queda en verde.

Comandos y resultados:

- `node --check tests/backend/deliverables.test.js` → OK (sin salida).
- `docker exec agency-pg psql -U agency -d postgres -c "DROP DATABASE IF EXISTS agency_t006_reg_test" -c "CREATE DATABASE agency_t006_reg_test OWNER agency"` → `DROP DATABASE` + `CREATE DATABASE` (la BD no existía; se usó una BD nueva, no `agency_test`).
- `$env:TEST_DATABASE_URL='postgres://agency:agency@localhost:5432/agency_t006_reg_test'; npm run test:backend` → **15 archivos, 53 tests pasados** (52 previos + 1 nuevo de T006). Sin fallos.
- `docker exec agency-pg psql -U agency -d postgres -c "DROP DATABASE agency_t006_reg_test"` → `DROP DATABASE` (BD temporal eliminada).

## Problemas y pendientes

- Ninguna incidencia. No se tocó código de la aplicación.
- Sin cambios en `src/game/` ni en vistas; no aplica verificación de interfaz.
