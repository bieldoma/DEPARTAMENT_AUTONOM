# 021 — CI roja corregida, main en verde y rama por defecto

- Plan: 002-landing-3d
- Tarea: cierre posterior al plan (CI de main y rama por defecto)
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20
- Intento: cierre

## Qué se hizo

Tras fusionar el plan 002 en `main` (`63c2477`), la CI de `main` (run `50653589497`) salió en rojo porque fallaba `INT-001` (`tests/e2e/base.spec.js`): el mensaje del propietario en el chat del CEO no aparecía tras pulsar Envia.

El orquestador delegó el diagnóstico y la corrección en el implementador (`ses_d6b92efbcffe9dgQ71SWXYKhY0`), sin tocar tests ni precargar datos.

## Por qué

El plan no se cierra con la CI en rojo y el propietario pidió expresamente arreglarlo, además de cambiar la rama por defecto de GitHub a `main`.

## Archivos

- modificado: `src/server/modules/messages/messages.service.js` (la revisión pasa a ser efecto secundario best-effort con `try/catch` y log; el mensaje se guarda siempre y el POST no falla por un fallo de revisión)
- creado: `docs/planes/002-landing-3d/logs/logs_implementador/011_fix-chat-ci.md`

## Resultado

- Causa raíz: `createMessage` hacía `await changeHandler(...)` dentro de la petición; un 404 de `requestChange` (proyecto inexistente u otro fallo) propagaba al POST y el cliente no añadía el mensaje al historial aunque quedaba guardado. `landingExists` ya impedía revisiones sin landing.
- Commits en `plan/002-landing-3d`: `e0d549b` (fix) y `2fc04ee` (merge). `main` = `2fc04ee2ecf8328631fb4366a7a24380c8909f74`.
- CI de `main` en verde: run `50655557859` (backend + Playwright). Rama del plan también en verde: run `50655349865`.
- Rama por defecto de GitHub cambiada a `main` (`gh repo view --json defaultBranchRef` → `main`).
- Tests locales del implementador con BD de test vacía (`agency_ci_test`): backend 23/23, E2E 3/3 con `CI=1`, build OK.
- Criterio de aceptación: cumplido.

## Problemas y pendientes

- `netstat -ano | findstr :9876`: sin LISTENING, así que el MCP de Blender sigue sin escuchar en el puerto (el propietario dice que le da «connected»).
- El servidor de desarrollo en `:3000` se detuvo durante los tests; se pidió al implementador reiniciarlo.
- Riesgo declarado: si la revisión falla, solo queda un `console.error` en servidor; el mensaje se guarda pero no hay aviso visible al propietario.
- Pendiente del propietario: autenticar Stitch (`npx @_davideast/stitch-mcp init` o `STITCH_API_KEY`).
