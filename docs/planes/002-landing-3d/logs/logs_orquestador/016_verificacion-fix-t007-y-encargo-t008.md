# 016 — Fix de T007 verificado y reencargo de T008

- Plan: 002-landing-3d
- Tarea: T007 y T008
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 2 de 2

## Qué se hizo

- Leídos el resumen y el log `docs/planes/002-landing-3d/logs/logs_implementador/010_fix-store-t007.md` (Intento 2 de 2).
- Verificado el criterio de la reapertura de T007: `src/client/stores/agency.store.js` compara los ids como texto con la ayuda `sameId` (en `loadTasks` y en el refresco por WebSocket de `revision.created`/`revision.updated`) y `onFlowEvent` guarda `payload.projectId` como string, de modo que `DepartmentProgress.vue` muestra la etapa actual. El componente cambia la raya del recuento por un guion (`- 1 tasques`), que es el texto que espera el test.
- Commits en la rama `plan/002-landing-3d` (pusheados): `af0bf10` (fix del store y del componente), `7dcb191` (tests del tester y su log, sin modificar), `db79c08` (log del implementador).
- Marcada T007 como `hecha` en `docs/planes/002-landing-3d/plan.md` (columna Estado).
- Reencargada T008 al subagent `tester` (`ses_d6bcac306ffeziyB2ZBu5YXzCA`): reejecutar los tests del sprint y dejar su log nuevo.

## Por qué

- El test E2E `T007-` fallaba por un defecto de la app (identidad string/número con BIGINT de PostgreSQL), no por el test; la reapertura de T007 y el fix del implementador lo han cerrado.
- El tester no tiene permisos para commitear: sus archivos ya quedaron integrados en `7dcb191` por el implementador, sin tocarlos.

## Archivos

- leído: docs/planes/002-landing-3d/logs/logs_implementador/010_fix-store-t007.md
- leído: docs/planes/002-landing-3d/plan.md
- modificado: docs/planes/002-landing-3d/plan.md (T007 `hecha`)
- creado: docs/planes/002-landing-3d/logs/logs_orquestador/016_verificacion-fix-t007-y-encargo-t008.md

## Resultado

Criterio de T007 (reapertura): cumplido. La verificación del implementador da `npm run build` en verde y `npm run test:e2e` con `DATABASE_URL=postgres://agency:agency@localhost:5432/agency_test` en 3 pasan / 0 fallan. Pendiente la reejecución de T008 por el tester para dar T008 por `hecha`.

## Problemas y pendientes

- Observación del tester para el revisor: `src/server/modules/orchestration/utils/landing.js` (`writeLanding`) con `version > 1` reescribe `landing/index.html` canónico con el texto del cambio como nombre/título de empresa; queda fuera de T007 y se traslada como observación sin aserción.
- Pendientes heredados: rama por defecto de GitHub en `plan/001-fundacion-agencia` (cambiar a `main`); logs del cierre 001 sin commitear (`docs/planes/001-fundacion-agencia/logs/logs_revisor/002_merge.md`, `logs_orquestador/014_merge-bloqueado.md`); autenticación de Stitch del propietario (`npx @_davideast/stitch-mcp init` o `STITCH_API_KEY`); MCP `blender` sin escuchar en 9876 (alternativa Blender headless); dependencia de CDN jsDelivr en la plantilla de landing.
