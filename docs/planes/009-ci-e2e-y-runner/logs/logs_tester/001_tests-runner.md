# 001 — Tests del runner real

- Plan: 009-ci-e2e-y-runner
- Tarea: T006
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se amplió `tests/backend/opencode-runner.test.js` con 8 tests `T005-` (sin tocar ninguna aserción existente ni código de la app) que cubren `spawn` + `stdin.end()`, timeout con kill del árbol, salida con código 0 y distinto de 0, y el fallback `cmd.exe /d /s /c` por ENOENT en Windows. El mock de `node:child_process.spawn` se extendió con modos de conducta (`ok`, `nonzero`, `enoent`, `hang`) y registro de llamadas a `stdin.end()` y al `spawn` de `taskkill`; no se lanzó `opencode` real.

Tests nuevos (todos en `tests/backend/opencode-runner.test.js`, `describe "runner real d'OpenCode: spawn, stdin i timeout"`):

1. `T005-tanca stdin just després de llançar i abans que el procés tanqui`: orden `stdin.end` → `close`, 1 llamada a `opencode`.
2. `T005-amb stdout i codi 0 retorna { status: 'done', result, executedBy }`: objeto completo con `result: "Resposta de l'agent"`, `tasks: []`, `executedBy: 'ceo'`.
3. `T005-un codi diferent de 0 retorna el stderr com a error català dins la dada`: `status: 'error'`, `result: ''`, `error` con el stderr en catalán.
4. `T005-un codi diferent de 0 sense stderr retorna el missatge català amb el codi`: `error` con «L'agent ha acabat amb el codi 3.» (prefijado por `errorMessage`).
5. `T005-en expirar el timeout en win32 mata l'arbre amb taskkill i retorna el missatge català`: temporizadores falsos, 300000 ms, 2.ª llamada `taskkill /T /F /PID 4242` con `windowsHide: true`, `error: "S'ha esgotat el temps d'espera de l'agent."`.
6. `T005-en expirar el timeout fora de win32 envia SIGTERM al procés`: `process.platform` simulado `linux`, `process.kill(4242, 'SIGTERM')`, sin `taskkill`, mismo mensaje catalán.
7. `T005-en win32 un ENOENT reintenta amb cmd.exe /d /s /c`: 2.ª llamada `cmd.exe` con `['/d','/s','/c','opencode','run','--agent','ceo','Hola']`, resultado `done`.
8. `T005-fora de win32 un ENOENT retorna error sense reintent`: 1 sola llamada, `status: 'error'`, mensaje `No s'ha pogut executar l'agent: spawn opencode ENOENT`.

Para simular plataforma se redefine `process.platform` (configurable) y se restaura en `afterEach`; `ORCHESTRATION_TIMEOUT_MS` se guarda y restaura igual que en el `describe` existente.

## Por qué

- Se usa `vi.useFakeTimers()` + `vi.advanceTimersByTimeAsync(300000)` para el timeout sin esperas reales, y se comprueba el `spawn` de `taskkill` y `process.kill` en lugar de matar procesos reales.
- Los dos primeros tests nuevos de código distinto de 0 fallaron al escribirlos con `error` igual al stderr crudo; la app antepone `No s'ha pogut executar l'agent: ` en `errorMessage()` (comportamiento correcto y en catalán). El fallo era de la expectativa del test, no de la app: se corrigió la aserción para incluir el prefijo y se mantuvo la cobertura.

## Archivos

- modificado: `tests/backend/opencode-runner.test.js` (mock extendido + 8 tests `T005-`)
- creado: este log

Pendiente de commit por el implementador (el tester no commitea):
- `tests/backend/opencode-runner.test.js`
- `docs/planes/009-ci-e2e-y-runner/logs/logs_tester/001_tests-runner.md`

## Resultado

Criterio de aceptación: cumplido. Comandos ejecutados:

- `node --check tests/backend/opencode-runner.test.js` → sin errores.
- `npm run test:backend` → 10 archivos, **38/38 tests en verde** (30 previos + 8 nuevos). Primer intento: 36/38 por las 2 expectativas corregidas arriba (ver reproducible: `npx vitest run tests/backend/opencode-runner.test.js`).
- `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_test'; $env:CI='1'; npm run test:e2e` → **3/3 en verde** (13.9 s, `workers: 1`). Puerto 3000 estaba libre antes de arrancar; no hubo que parar ningún servidor.

Sin fallos de aplicación detectados.

## Problemas y pendientes

- Ninguno. Queda el commit y push de los dos archivos por el implementador y el paso al revisor.
