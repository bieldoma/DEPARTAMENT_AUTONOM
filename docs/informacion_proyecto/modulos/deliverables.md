# Módulo deliverables

## Responsabilidad

Documentación, archivos, resultados parciales y entregables finales de cada proyecto.

## Especificación

- Documentos y archivos organizados por proyecto.
- Entregables finales preparados por el departamento de Entregas.
- Calidad revisa y valida antes de marcar un entregable como definitivo.
- Todo consultable desde la interfaz de gestión.

## Flujo

1. Los departamentos generan documentos y resultados.
2. Entregas los organiza y prepara la presentación.
3. Calidad verifica.
4. El CEO presenta el entregable al propietario.

## Permisos

- Escritura: backend.
- Lectura: interfaz de gestión.

## Estado actual

2026-12-21 — plan 004-reuniones-control (T006): módulo `src/server/modules/deliverables/` con tablas `documents` (`projectId`, `title`, `path`, `kind`, `status`, `validatedBy`) y `deliverables` en `002_meetings_clients_deliverables.sql`; estados `draft|in_review|validated|delivered`; `GET/POST/PATCH /api/projects/:id/documents` y `/deliverables` (el PATCH admite id en ruta o cuerpo y no modifica filas de otro proyecto); al validar se registra `validatedBy` con el jefe de Calidad resuelto por departamento. Vista `DeliverablesView.vue` (ruta `/deliverables`) en catalán. Probado por `tests/backend/deliverables.test.js` e `INT-004`.
