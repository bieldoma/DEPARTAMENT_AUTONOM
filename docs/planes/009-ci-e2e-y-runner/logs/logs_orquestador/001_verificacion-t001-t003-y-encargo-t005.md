# 001 — Verificación de T001/T003 y encargo de T005

- Plan: 009-ci-e2e-y-runner
- Tarea: T001, T003, T005
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

- Creado el plan 009 (CI roja por INT-001 y diagnóstico del runner real).
- Verificado el resultado del implementador (sesión `ses_d6b7e4221ffeDApxDv36LX602J`):
  - **T001** (commit `46194a9`): causa raíz de la CI roja = los E2E comparten `agency_test`; con 2 workers, el `afterEach` de un test borraba datos que el otro usaba (errores `El projecte no existeix.` / `La conversa no existeix.`). Fix: `playwright.config.js` → `workers: 1` con comentario; sin tocar tests ni app. E2E 15/15 con `--repeat-each=5` bajo `CI=1`; backend 30/30.
  - **T003** (commit `813d47d`): causa = `opencode run` espera EOF en stdin aunque el prompt vaya por argumento; con `stdin.end()` los agentes `ceo`, `jefe-analisis`, `agente-diseno`, `agente-3d` responden en 1,7–3,1 s (`exit-0`). No es modelo, permisos ni MCP. Propuesta: `spawn` + `child.stdin.end()` inmediato y timeout con `taskkill /T /F`; `execFile({ input: '' })` no basta.
- Plan 009 actualizado: T001 y T003 `hecha`; añadidas T005 (`opencode-runner.js` con `spawn` + `stdin.end()`) y T006 (tests del runner real, tester).

## Por qué

Sin el fix de stdin, cualquier encargo con `ORCHESTRATION_RUNNER=opencode` bloquea cada agente 300 s y no genera diseño; sin el fix de workers, la CI de `main` es inestable.

## Archivos

- modificado: `docs/planes/009-ci-e2e-y-runner/plan.md`
- creado: `docs/planes/009-ci-e2e-y-runner/logs/logs_orquestador/001_verificacion-t001-t003-y-encargo-t005.md`

## Resultado

T005 delegada al implementador: reescribir la ejecución de `opencode-runner.js` con `spawn` y `stdin.end()`, timeout con `taskkill /T /F`, mismos contratos y mensajes; adaptar mocks de `tests/backend/opencode-runner.test.js`; log `logs_implementador/005_runner-stdin.md`. Log nuevo esperado.

## Problemas y pendientes

- Pendientes: T005, T006 (tester), T002 y T004 (revisor), merge y CI verde.
- Después: repetir el encargo real de la cafetería para ver el diseño con OpenDesign.
- La serialización de E2E (`workers: 1`) alarga la CI.
