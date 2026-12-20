# 001 — Fix de la CI (INT-001)

- Plan: 010-landing-estudio
- Tarea: T004
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se corrigió en el store una carrera que podía hacer desaparecer el mensaje recién enviado en el xat amb el CEO: `loadMessages()` sustituía `messages.value` por la lista devuelta por la API, aunque una carga iniciada antes del envío llegara después y sobrescribiera el mensaje añadido con la respuesta del POST (o con el evento WS `message.created`). Ahora la lista se fusiona por `id`, conservando los mensajes locales que aún no están en la respuesta. No se tocó `tests/e2e/base.spec.js` ni se añadieron esperas.

## Por qué

- `gh run view 50671665850 --log-failed` y `gh api .../actions/runs/50671665850/artifacts` devuelven **HTTP 404**: ese run no existe en `bieldoma/DEPARTAMENT_AUTONOM`. El histórico de runs muestra como único fallo rojo de `main` el `50666642232` (merge del plan 008), ya diagnosticado en el plan 009; el run actual de `main` (`50675757961`, merge del plan 009) está en verde con backend y Playwright OK.
- Aun con `workers: 1` (fix del plan 009), quedaba una carrera interna en la UI: `CeoChatView.prepareChat()` llama a `loadMessages()` al montar; si esa petición termina después de que `sendMessage()` haya añadido el mensaje, la asignación directa `messages.value = lista` lo elimina y el `<li>` con el texto del mensaje no aparece en 5 s. Encaja con el síntoma de `INT-001` y con los `error-context` donde la lista aparecía vacía.
- La fusión por id es una corrección de datos en la app, no un parche del test: la lista del servidor sigue siendo la fuente de los mensajes persistidos y los locales se conservan hasta que el servidor los devuelve.

## Archivos

- modificado: `src/client/stores/agency.store.js` — `loadMessages()` fusiona por id.
- creado: este log.

## Resultado

Criterio de aceptación: cumplido. `node --check src/client/stores/agency.store.js`, `npm run build` (29 módulos), `npm run test:backend` (10 archivos, 38/38) y `npx playwright test tests/e2e --repeat-each=20` con `CI=1` y BD `agency_test` (60/60) en verde. No se dejó servidor en :3000.

## Problemas y pendientes

- No se pudo inspeccionar el run `50671665850` porque no existe en el repo; el análisis se apoya en el código y en la reproducción por estrés.
- Si el fallo reaparece en CI, hace falta el id real del run y su `error-context` para afinar la causa.
