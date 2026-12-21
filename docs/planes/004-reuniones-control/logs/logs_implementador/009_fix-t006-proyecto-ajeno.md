# 009 — Corrección de T006: documento y entregable de otro proyecto

- Plan: 004-reuniones-control
- Tarea: T006
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 2 de 2

## Qué se hizo

Corregido el fallo informado por el tester: `PATCH /api/projects/:id/documents/:documentId` y `/deliverables/:deliverableId` con un id que pertenece a otro proyecto devolvían 404, pero la fila ya había sido actualizada. La causa estaba en `buildUpdate()` del repositorio: el `UPDATE` filtraba solo por `id`, así que el servicio actualizaba la fila y después comprobaba `project_id` al leer el `RETURNING`.

La corrección lleva el `project_id` al propio `WHERE` (`UPDATE ... WHERE id = $N AND project_id = $N+1 RETURNING ...`) en `buildUpdate`, y `updateDocument`/`updateDeliverable` reciben el `projectId` del servicio y lo añaden a los valores (`push(id, projectId)`). Con id ajeno la consulta no afecta ninguna fila, devuelve `null` y el servicio lanza el 404 existente sin haber modificado nada. Las ramas de `data` vacío siguen usando `findDocumentById`/`findDeliverableById` y la comprobación de `project_id` del servicio, que no actualizan.

No se cambió la API pública: mismas rutas, mismo cuerpo del PATCH y mismos eventos (`document.updated`, `deliverable.updated`).

## Por qué

Filtrar en el `WHERE` es la única forma de evitar la escritura: comprobar `project_id` después del `UPDATE` (intento 1) deja la fila modificada aunque se responda 404. Se mantuvo el servicio con su comprobación de `project_id` como defensa adicional, sin duplicar reglas ni tocar los modelos. No se añadieron ni modificaron tests: el tester cubrirá la aserción de no modificación en la siguiente delegación.

## Archivos

- modificado: `src/server/modules/deliverables/deliverables.repository.js`
- modificado: `src/server/modules/deliverables/deliverables.service.js`
- creado: `docs/planes/004-reuniones-control/logs/logs_implementador/009_fix-t006-proyecto-ajeno.md`
- leído: `docs/planes/004-reuniones-control/logs/logs_orquestador/010_verificacion-t008-reapertura-t006.md`
- leído: `docs/planes/004-reuniones-control/logs/logs_tester/001_tests-sprint-4.md`
- leído: `docs/planes/004-reuniones-control/specs/006_entregables.md`
- leído: `docs/planes/004-reuniones-control/logs/logs_implementador/006_entregables.md`

## Resultado

Criterio de aceptación: cumplido — documentos y entregables quedan asociados a su proyecto; un PATCH con id de otro proyecto no modifica la fila y devuelve 404.

Evidencia:

- `node --check` OK en `deliverables.repository.js` y `deliverables.service.js`; sin `=>`, `...`, `.find(`, `forEach`, `require(` ni ternarios en el código nuevo.
- BD nueva `agency_t006_fix_test` (sin usar `agency_test`). Script HTTP temporal (borrado tras usarlo) contra el servidor real: dos proyectos A y B; documento y entregable creados en A; PATCH de cada uno por la ruta de B con `status: validated`/`delivered` → **404** en ambos; lectura directa en BD → documento `status=draft` y `validated_by=null`, entregable `status=draft`. Resultado: `T006-FIX PASS`.
- `TEST_DATABASE_URL=postgres://agency:agency@localhost:5432/agency_t006_fix_test npm run test:backend` → **15 archivos, 52/52 tests pasados** (sin regresiones).
- BD temporal eliminada al terminar.

## Problemas y pendientes

- El tester debe añadir la aserción de no modificación en `tests/backend/deliverables.test.js` y reejecutar la suite antes de T009.
- Sin cambios en `src/game/` ni en vistas. La migración 002 sigue aplicándose entera solo en BD nueva, según lo registrado en el intento 1.
