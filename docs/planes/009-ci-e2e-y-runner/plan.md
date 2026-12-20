# Plan 009 — CI en rojo (INT-001) y diagnóstico del runner real

- estado: completado
- sprint: 2 (ajuste tras fusionar el plan 008)
- petición del propietario: quiere ver el diseño generado con OpenDesign; para eso el flujo real debe terminar y la CI debe estar en verde.

## Objetivo

1. La CI de `main` está en rojo tras fusionar el plan 008 (run `50666642232`): falla `INT-001-base` (`tests/e2e/base.spec.js:111`, `expect(sentMessage).toBeVisible()` sobre `getByRole('listitem').filter({ hasText: 'Missatge <sufix>' })` a los 5 s). En local el mismo test pasa (3/3). Hay que encontrar la causa (no debilitar el test) y arreglarla.
2. El encargo real con `ORCHESTRATION_RUNNER=opencode` sigue sin terminar: proyecto 17, tareas `bloqueada`/`reabierta`/`doing`, cada agente agota los 300 s (`S'ha esgotat el temps d'espera de l'agent.`), sin `brand/`, `design/`, `3d/` ni `landing/`. Hay que diagnosticar por qué `opencode run --agent <nombre> <prompt>` no devuelve a tiempo (¿cuelga, espera entrada, tarda de verdad, requiere flags, los agentes `ceo`/`jefe-*` existen y se lanzan bien?).

## Tareas

| Id | Tarea | Subagente | Criterio | Estado |
| --- | --- | --- | --- | --- |
| T001 | Arreglar CI roja (INT-001 en CI) | implementador | La CI de `main` pasa en verde con la corrección en la app, sin tocar `tests/e2e/base.spec.js` ni debilitar aserciones | hecha (`playwright.config.js` `workers: 1`, causa: `afterEach` de un test borraba la BD del otro) |
| T002 | Revisión del fix de CI | revisor | Veredicto en `logs_revisor` sin incumplimientos | hecha (APROBADA CON NOTAS) |
| T003 | Diagnóstico del runner real `opencode` | implementador | Log en `logs_implementador` con evidencia (comandos, tiempos, salidas) de por qué `opencode run --agent <agente>` no termina en 300 s y qué haría falta para que funcione | hecha (causa: `opencode run` espera EOF en stdin; con `stdin.end()` los agentes responden en 1,7–3,1 s) |
| T004 | Revisión del diagnóstico | revisor | Veredicto en `logs_revisor` | hecha (APROBADA CON NOTAS) |
| T005 | Arreglar `opencode-runner.js`: `spawn` con `stdin.end()` | implementador | Con `ORCHESTRATION_RUNNER=opencode` una ejecución de `run("ceo", …)` devuelve la respuesta en segundos (sin colgarse en stdin); timeout con `taskkill /T /F` en Windows; mensajes en catalán; tests backend en verde | hecha (llamada real `ceo`: 2589 ms; backend 30/30) |
| T006 | Tests del runner real | tester | Tests de backend que cubren `spawn` + `stdin.end()` y el timeout/kill (con proceso simulado) | hecha (38 tests backend; E2E 3/3) |

## Archivos

- `src/client/**` o `src/server/**` según causa del fallo de CI
- `docs/planes/009-ci-e2e-y-runner/logs/`

## Modelos por rol

- implementador: `opencode-go/hy4-flash#high`
- revisor: `opencode-go/hy4-flash#high`
- orquestador: `opencode-go/deepseek-v4.1-flash#max`

## Reintentos

Límite de 2 intentos fallidos por tarea antes de escalar al analista.
