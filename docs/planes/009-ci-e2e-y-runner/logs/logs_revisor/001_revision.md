# 001 — Revisión del plan 009

- Plan: 009-ci-e2e-y-runner
- Tarea: T002 y T004
- Agente: revisor (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Veredicto

**APROBADA CON NOTAS**

Sin bloqueantes. Los criterios de T001, T003, T005 y T006 están cumplidos y verificados contra los archivos en disco y los logs del plan. Quedan observaciones menores no funcionales que no exigen nueva revisión.

## Referencia revisada

- Rama: `plan/009-ci-e2e-y-runner`.
- Commits: `46194a9` (T001), `813d47d` (T003), `cb50eb1` y `e257923` (T005).
- En disco, pendientes de commit: `tests/backend/opencode-runner.test.js` y `docs/planes/009-ci-e2e-y-runner/logs/logs_tester/001_tests-runner.md` (T006), además de `plan.md` y los logs del orquestador.
- Spec/alcance: `docs/planes/009-ci-e2e-y-runner/plan.md` (T001–T006) y los logs `logs_implementador/001`, `003`, `005`, `logs_tester/001` y `logs_orquestador/001`–`003`.

## Comprobación por tarea

### T001 — fix de la CI roja (revisión T002)

- `playwright.config.js:14` contiene `workers: 1` y el comentario en español de las líneas 12–13 explica la causa (tests que comparten BD y `afterEach` que borra filas que otro test usa).
- `tests/e2e/base.spec.js:110-111` conserva el localizador `getByRole('listitem').filter({ hasText: messageBody })` y `expect(sentMessage).toBeVisible()`; el `afterEach` sigue en `:31`. No se observan aserciones debilitadas ni esperas a ciegas.
- No hay cambios de la app en los archivos revisados; el implementador documenta en `logs_implementador/001_fix-ci.md:18` que la vía de mitigación en el store se revirtió para no ampliar alcance.
- Evidencia de aceptación en el log: `CI=1` + `--repeat-each=5` → 15/15 con `workers: 1` frente a 5 fallos de 15 con 2 workers; `npm run test:backend` 30/30; `npm run build` correcto. Criterio cumplido.

### T003 — diagnóstico del runner real (revisión T004)

- `logs_implementador/003_diagnostico-runner.md:15-31` aporta tabla con comandos literales, estado de stdin, duraciones (60024 ms / 60024 ms / 60014 ms / 60015 ms / 60018 ms con stdin abierto frente a 2514 / 1916 / 1726 / 3100 / 1913 / 2619 ms con `child.stdin.end()`) y resultados (`TIMEOUT-60s` frente a `exit-0`).
- Identifica la causa en `opencode-runner.js` (`execFile` sin cerrar stdin) y descarta alternativas con evidencia: `--auto`, `--standalone`, quitar `--agent` y `execFile(..., { input: '' })` (30 s de timeout medido).
- Revisa las declaraciones de agentes y la configuración MCP sin encontrar otra causa. Sin cambios de código. Evidencia suficiente.

### T005 — `opencode-runner.js`

- `src/server/modules/orchestration/opencode-runner.js:3`: `import { spawn } from 'node:child_process'` (prefijo `node:`, ESM).
- `:56` `spawn(command, args, { windowsHide: true, timeout: timeout })`; `:98` `child.stdin.end()` inmediato, antes del `setTimeout` de `:100-105`. Salida acumulada en `:77-82`.
- `:10-23` `readTimeout()`: defecto 300000 (`DEFAULT_TIMEOUT_MS`), techo 600000 (`MAX_TIMEOUT_MS`), `Number.isInteger` y `value > 0`.
- `:42-52` `killTree()`: `spawn('taskkill', ['/T', '/F', '/PID', String(pid)], { windowsHide: true })` en win32, `process.kill(pid, 'SIGTERM')` fuera, con `try/catch`.
- `:109-118` `execute()`: fallback a `cmd.exe /d /s /c` solo en win32 y `ENOENT`/`EINVAL`, con `.concat(args)` (sin spread).
- `:32-40` y `:84-95` conservan los mensajes catalanes (`S'ha esgotat el temps d'espera de l'agent.`, `No s'ha pogut executar l'agent: …`, `L'agent ha acabat amb el codi …`). `:120-138` mantiene el formato de retorno (`agentName`, `stage`, `status`, `result`, `tasks`, `error`, `executedBy`). `runner.js` no aparece tocado.
- `codigo-biel`: sin `=>`, `.find(`, `.forEach(`, spread, operador ternario ni `require(` en el archivo (búsqueda aplicada sobre el fichero). Funciones declaradas y identificadores en inglés con comentarios en español.
- Secretos: única referencia a entorno es `process.env.ORCHESTRATION_TIMEOUT_MS` (`:11`), no sensible.
- Evidencia: `node --check` correcto, backend 30/30 y llamada real `run('ceo', …)` en 2589 ms con `{ status: 'done', result: 'ok', executedBy: 'ceo' }` (`logs_implementador/005_runner-stdin.md:27`).

### T006 — tests del runner real

- `tests/backend/opencode-runner.test.js:113-188` conserva el `describe` preexistiente con sus cuatro tests `T001-` y sus aserciones (incluida `options.timeout` en `:137`, `:155`, `:170`, `:185`).
- `:190-321` añade 8 tests `T005-` con mock de `node:child_process.spawn` (`:36-111`) y modos `ok`/`nonzero`/`enoent`/`hang`:
  - `:216` orden `stdin.end` → `close` y una sola llamada;
  - `:226` retorno completo con código 0;
  - `:239` y `:252` código distinto de 0 con/sin stderr y mensaje catalán con prefijo;
  - `:262` timeout en win32 → `taskkill /T /F /PID 4242` con `windowsHide: true` y mensaje de agotamiento;
  - `:281` timeout fuera de win32 → `process.kill(4242, 'SIGTERM')` sin `taskkill`;
  - `:297` ENOENT en win32 → fallback `cmd.exe /d /s /c` con `stdin.end` dos veces;
  - `:311` ENOENT fuera de win32 → error sin reintento.
- El mock sustituye una dependencia externa (el proceso `opencode`), no la lógica bajo prueba; restaura plataforma, temporizadores, spies y entorno en `afterEach` (`:201-214`).
- `codigo-biel`: sin construcciones prohibidas en el fichero; `for` clásico en `:47`, `:147`, `:162`, `:177`, funciones declaradas en todos los callbacks.
- Evidencia: `node --check` correcto, `npm run test:backend` 38/38 y `npm run test:e2e` 3/3 con `CI=1` (`logs_tester/001_tests-runner.md:42-46`). Los dos fallos iniciales fueron de expectativas del test, corregidas sin tocar la app (`:29`).

## Notas no bloqueantes

1. `src/server/modules/orchestration/opencode-runner.js:56` — además del temporizador propio (`:100`), se pasa `timeout` a `spawn`, por lo que Node también envía `SIGTERM` al expirar. Está justificado en `logs_implementador/005_runner-stdin.md:17` para conservar la aserción preexistiente `options.timeout`; el `finish` del temporizador propio se resuelve de forma síncrona, pero conviene vigilar el solapamiento en ejecuciones reales que agoten el timeout.
2. `src/server/modules/orchestration/opencode-runner.js:44` — el hijo `taskkill` no registra listener de `error`; si el ejecutable no existiera, el evento sin manejar podría abortar el proceso. Riesgo bajo porque `taskkill` está presente en Windows.
3. `src/server/modules/orchestration/opencode-runner.js:57-58,77-82` — `stdout`/`stderr` se acumulan sin límite de tamaño (el `execFile` anterior tenía `maxBuffer`). Fuera de la spec; riesgo de memoria con agentes muy verbosos.
4. Cobertura no incluida (ya señalada por el orquestador en `logs_orquestador/003_verificacion-t006.md:33`): rama `EINVAL` del fallback Windows y `ENOENT` del propio `cmd.exe`. Riesgo bajo y no exigido por la spec de T006.
5. Limitación de entorno: el rol revisor tiene denegado el acceso a `shell`, por lo que no se pudieron ejecutar `git status`, `git diff` ni consultar la CI de GitHub. La verificación de alcance se hizo sobre los archivos en disco indicados en el encargo y sobre los logs del plan; todos los archivos implicados fueron leídos. Esto no impide validar los criterios de aceptación, pero la comprobación de "sin cambios fuera de la spec" depende de lo declarado en los logs para los commits `46194a9`–`e257923`.

## Comprobaciones

- Revisión estática de `playwright.config.js`, `src/server/modules/orchestration/opencode-runner.js`, `tests/backend/opencode-runner.test.js` y `tests/e2e/base.spec.js`.
- Búsqueda de construcciones prohibidas por `codigo-biel` y de secretos en los tres JS tocados: sin hallazgos bloqueantes.
- No se ejecutaron tests (competencia del tester, según el flujo del plan). Evidencia de ejecución aportada: backend 38/38 y E2E 3/3 en `logs_tester/001_tests-runner.md`;backend 30/30 y llamada real de 2589 ms en `logs_implementador/005_runner-stdin.md`; E2E 15/15 con `--repeat-each=5` en `logs_implementador/001_fix-ci.md`.
- CI: no consultada (sin acceso a `shell`/`gh` desde este rol; los logs no incluyen el número de run de la rama del plan).

## Decisión siguiente

Sin bloqueantes que devolver al implementador. Quedan para el orquestador: el commit y push de los dos archivos del tester aún pendientes, verificar la CI de la rama en verde y, solo entonces, fusionar `plan/009-ci-e2e-y-runner` en `main`. Este revisor no ha fusionado ni hecho commit: el acceso a `git`/`shell` está denegado para este rol, por lo que este log queda escrito en disco sin commitear.
