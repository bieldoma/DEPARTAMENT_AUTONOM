# 009 — T004 reabierta: test existente en rojo

- Plan: 011-oficina-hexagonal
- Tarea: T004
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-22
- Intento: 2 de 2

## Qué se hizo

Se leyó el log del implementador `logs_implementador/002_backend-progress.md` y se verificó el criterio de aceptación de T004. Se reabrió T004 en `plan.md` y se encarga el segundo intento al implementador.

## Por qué

El criterio de T004 incluye expresamente «tests existentes en verde». El campo `progress` 0/50/100 está cumplido, pero `tests/backend/office-subagents.test.js` (línea 95) falla: compara un objeto exacto de 7 campos y el subagente ahora tiene 8 (`progress: 0`, porque su tarea está en `todo`). El log del implementador indica que no modificó el test por ser competencia de T007, pero la spec de T004 no prohíbe actualizar los tests existentes (solo prohíbe tocar frontend y `src/game`) y su criterio exige que sigan en verde. Por tanto T004 no cumple y se reabre con nota concreta.

## Archivos

- leído: docs/planes/011-oficina-hexagonal/logs/logs_implementador/002_backend-progress.md
- modificado: docs/planes/011-oficina-hexagonal/plan.md

## Resultado

Criterio de aceptación: no cumplido — los tests existentes no quedan en verde: `office-subagents.test.js` línea 95 espera un objeto de 7 campos y ahora el subagente devuelve 8 (falta `progress: 0` en la aserción `toEqual`).

## Problemas y pendientes

Segundo intento de T004: actualizar la aserción de `tests/backend/office-subagents.test.js` para incluir `progress: 0` (o el valor que corresponda), dejar verdes `office.test.js` y `office-subagents.test.js`, commit y push en `plan/011-oficina-hexagonal`, y nuevo log `logs_implementador/003_backend-progress-intento-2.md` con `Intento: 2 de 2`.
