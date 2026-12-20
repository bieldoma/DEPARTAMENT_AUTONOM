# 005 — Runner real: spawn con stdin cerrado

- Plan: 009-ci-e2e-y-runner
- Tarea: T005
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se reescribió la ejecución de `opencode-runner.js` con `spawn` en lugar de `execFile`. El hijo se lanza con `stdio` de pipes, se acumulan `stdout` y `stderr`, y se llama a `child.stdin.end()` inmediatamente después de `spawn`: `opencode run` deja de esperar EOF y responde en segundos. El timeout sigue saliendo de `readTimeout()` (defecto 300000 ms, techo 600000 ms, solo enteros positivos); al expirar se mata el árbol (`taskkill /T /F /PID` en Windows, `SIGTERM` en otros sistemas) y se rechaza con `killed: true`, por lo que `errorMessage` devuelve «S'ha esgotat el temps d'espera de l'agent.». Se conserva el fallback a `cmd.exe /d /s /c` solo para ENOENT/EINVAL en Windows, el formato de retorno y `runner.js` sin cambios.

En `tests/backend/opencode-runner.test.js` se cambió únicamente el mock: ahora intercepta `node:child_process.spawn` con un emisor mínimo que entrega `Resposta de l'agent\n` por `stdout` y cierra con código 0. Las aserciones de comportamiento (comando, argumentos, `options.timeout`, estados y mensajes) quedan intactas.

## Por qué

El diagnóstico de T003 demostró que `opencode run` espera EOF en stdin aunque el mensaje llegue como argumento: con stdin abierto todos los agentes agotaban el timeout sin escribir nada, y con `child.stdin.end()` respondían en 1,7–3,1 s. `execFile(..., { input: '' })` no cerró stdin en este entorno (medido: 30 s de espera), así que hacía falta cambiar a `spawn`. Se pasa `timeout` también en el objeto de opciones para conservar la comprobación existente del test sin tocar aserciones.

## Archivos

- modificado: `src/server/modules/orchestration/opencode-runner.js`
- modificado: `tests/backend/opencode-runner.test.js` (solo el mock)
- creado: este log

## Resultado

Criterio de aceptación: cumplido. `node --check` en los dos JS tocados, `npm run test:backend` 10 archivos y 30/30 tests en verde. Llamada real con `ORCHESTRATION_RUNNER=opencode`: `run('ceo', 'Respon només: ok', { stage: 'plan' })` devolvió en **2589 ms** `{ status: 'done', result: 'ok', executedBy: 'ceo' }`. No hizo falta daemon de OpenDesign para esta llamada. No se cambió la configuración global ni `runner.js`.

## Problemas y pendientes

- La orden de shell que envolvió la llamada real siguió viva unos segundos después de imprimir el resultado (presentación del harness), pero el proceso de la prueba imprimió y terminó con el resultado correcto.
- Queda repetir el encargo completo con el runner real para comprobar que las seis tareas llegan a `hecha` con el nuevo runner; no se hizo en esta tarea.
