# 015 — T007 reabierta por CI E2E en rojo en la revisión de T008

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-25
- Intento: 2 de 2

## Qué se hizo

- Se leyó el veredicto del revisor en `logs_revisor/001_revision-final.md`: **RECHAZADA** sobre el commit `2992531` de `plan/011-oficina-hexagonal`.
- Bloqueante: la CI del commit falló en `npm run test:e2e` (run #115, `51837958041`, job `160261821362`, `conclusion: failure`, exit 1). `npm ci` y `npm run test:backend` sí pasaron. El revisor no pudo leer el detalle del fallo (API de logs con 403).
- Se marcó T007 `hecha` → `en curso` (reabierta, intento 2 de 2) y T008 `en curso` → `reabierta` en `plan.md`, a la espera de nueva revisión con la CI en verde.
- Se delega T007 al tester para consultar el log del run, reproducir y corregir el fallo E2E en CI.

## Por qué

- La spec 008 y las reglas de git-flow exigen CI en verde antes de aprobar la revisión y fusionar el plan en `main`.
- La verificación local del tester (backend 17 archivos/57 tests y E2E 9/9 en local) no coincide con la CI real, así que hay que diagnosticar la diferencia de entorno o el caso E2E que falla en Actions.

## Archivos

- leído: docs/planes/011-oficina-hexagonal/logs/logs_revisor/001_revision-final.md
- leído: docs/planes/011-oficina-hexagonal/plan.md
- modificado: docs/planes/011-oficina-hexagonal/plan.md
- creado: docs/planes/011-oficina-hexagonal/logs/logs_orquestador/015_t007-reabierta-ci-e2e.md

## Resultado

Criterio de aceptación: no cumplido — la revisión final no puede aprobarse mientras la CI de la rama del plan esté en rojo (`Run npm run test:e2e`, run #115). Resto de comprobaciones de la revisión conformes (specs T001–T007, manifiesto v4, 104 rutas de assets, reglas `codigo-biel`).

## Problemas y pendientes

- T007 reabierta (intento 2 de 2) al tester: diagnosticar el fallo de `npm run test:e2e` en CI, corregir tests si procede (o informar si la causa está en `src/game` para reabrir T005/T006) y dejar la suite en verde.
- Tras el arreglo, se requiere commit/push en `plan/011-oficina-hexagonal` (implementador), nueva pasada de CI verde y nueva revisión T008 (intento 2) antes de cerrar y fusionar.
