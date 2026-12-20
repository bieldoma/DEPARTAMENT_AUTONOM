# 001 — Revisión final del sprint 2

- Plan: 002-landing-3d
- Tarea: T009
- Agente: revisor (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Revisé el sprint 2 contra las specs T001–T008, `AGENTS.md`, `convenciones.md` y `workflow.md`. Leí los logs del implementador (001–010, incluidos los tres intentos de exportación `.glb`), del tester (001–002), del analista (001) y del orquestador (001–017), además del código tocado y las configuraciones de los agentes con MCP. Como el shell está denegado en esta sesión, contrasté el cambio por lectura directa de archivos y con `grep`, no con `git diff`.

Comprobaciones ejecutadas:

- `codigo-biel`: búsqueda de `=>`, `.forEach(`, `.find(`, `...`, `require(` en `src/` y `tests/`. Único resultado: `src/client/App.vue:102` (`Carregant dades...`), texto en catalán preexistente, no spread. Búsqueda de ternarios (`?` no seguido de `.`/`?`): solo URLs de query y `indexOf('?')` en tests, legítimos. Sin `.env`, claves ni tokens en el repo (`opencode.jsonc` está fuera del repo y usa `{env:...}` en todos sus MCP).
- Textos visibles y errores en catalán en `landing.js`, `design*.service.js`, `messages.service.js`, `agency.store.js` y `DepartmentProgress.vue`.
- Prefijos `TXXX-`/`INT-NNN-` en los 34 casos de `tests/`; los nuevos son `T002-`, `T005-`, `T006-` y `INT-002-`/`T007-`.
- Permisos MCP: `agente-diseno.md` solo `stitch*` (más read/glob/grep) y `agente-3d.md` solo `blender*` (más read/glob/grep); ambos sin shell, sin delegación, sin edit y sin Playwright. Mínimos y acordes a T002/T003.

## Por qué

Veredicto: **APROBADA CON NOTAS**. Todos los criterios de aceptación de T001–T008 están implementados y verificables; no hay bloqueantes ni ampliación de alcance no justificada (el cableado en controladores y `app.js` y el model/repository de revisiones están motivados en los logs de T005 y T006). Las notas siguientes son observaciones no funcionales que no exigen nueva revisión.

## Archivos

- creado: `docs/planes/002-landing-3d/logs/logs_revisor/001_revision-final.md`
- leídos (sin modificar): specs T001–T008; logs `logs_implementador/001`–`010`, `logs_tester/001`–`002`, `logs_analista/001`, `logs_orquestador/001`–`017`; `opencode.jsonc` (fuera del repo); `.opencode/agents/agente-diseno.md`, `.opencode/agents/agente-3d.md`; código de `orchestration`, `design`, `design-3d`, `projects`, `messages`, `client`, `templates/landing`, migraciones y tests.

## Resultado

Criterio de aceptación de T009: cumplido. Veredicto y observaciones con ruta y línea:

- `src/server/modules/orchestration/utils/landing.js:103` — `writeLanding` (nota no bloqueante, observación trasladada por el orquestador): con `version > 1` reescribe el `landing/index.html` canónico llamando a `landingValues(prompt, 1)`, donde `prompt` es el texto del cambio; `landingValues` usa ese texto para `NOM_EMPRESA` y `TITOL_HERO` (líneas 63–64). Efecto: la landing canónica pierde el prompt original de la empresa tras una revisión. No incumple T006 (que pide una nueva versión del artefacto, no conservar el original en la ruta canónica) y T008 no lo aserta, por lo que se registra como nota. Corrección sugerida (fuera de alcance de esta revisión): conservar los valores de la v1 para la ruta canónica.
- T003, desviación evaluada: **razonable y documentada**. El `.glb` se exportó con Blender 5.3.1 en modo headless en lugar de por el MCP `blender`, porque el puerto 9876 no escuchaba tras dos intentos y un reintento. Queda registrado en `logs_implementador/004`–`006`, `logs_analista/001` (opción B), `logs_orquestador/008` y `010`, y en `docs/planes/002-landing-3d/plan.md:58` (estado `hecha` con nota de desviación). El artefacto es un GLB válido de 1992 bytes y el objetivo de T003 (dejar `.glb` verificable para T004) se cumplió. No es bloqueante; si el propietario prefiere el medio exacto de la spec, hace falta decisión y ajuste de la spec.
- Sin incumplimientos bloqueantes: ningún criterio incumplido, ninguna infracción de `codigo-biel`, ningún secreto en el repo, permisos MCP mínimos, textos en catalán, tests con prefijo y sin cambios de alcance no justificados.

Verificación de pruebas (según evidencia del tester, no ejecutadas por el revisor): `npm run test:backend` → 8 archivos / 23 tests en verde; `npm run test:e2e` con `DATABASE_URL` de `agency_test` → 3/3 en verde, dos ejecuciones estables. CI de la rama: no consultada (sin acceso a GitHub Actions desde esta sesión); se comprueba en el cierre/merge, según `merge-ci.md`.

## Problemas y pendientes

- **Integración en git no ejecutada**: el shell está denegado en esta sesión de subagente (`Permission denied: shell`) y la configuración de permisos del revisor no incluye `git add`/`git commit`; por tanto no pude commitear ni hacer push de los archivos pendientes del plan (`plan.md`, `logs_orquestador/001`–`017`, `logs_tester/002`, este log, y los logs de cierre del plan 001 si existen). Quedan sin commitear; debe integrarlos una sesión con permiso de escritura en git (implementador) o el orquestador.
- No se fusiona la rama en `main`: pendiente el cierre del plan por el orquestador (módulos, memoria y estado `completado`) y la verificación de CI en verde antes del merge.
- Pendientes de entorno heredados, no bloqueantes para la revisión: autenticación de Stitch por el propietario (`npx @_davideast/stitch-mcp init` o `STITCH_API_KEY`); MCP `blender` sin escuchar en 9876; dependencia de la plantilla de la CDN jsDelivr; `npm run test:e2e` en local exige exportar `DATABASE_URL` de `agency_test`.
