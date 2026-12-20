# 011 — Arreglo del fallo de INT-001 en la CI de main

- Plan: 002-landing-3d
- Tarea: T007 (mensajes y chat con el CEO) — corrección urgente de CI sin spec nueva
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo
Se reprodujo el fallo de INT-001 con una base de test vacía (`agency_ci_test`) y se aisló la causa con una prueba directa de la API: un mensaje del propietario con un `projectId` que ya no existe se guarda en BD pero el POST devuelve 404 porque `createMessage` espera sin protección a `changeHandler` → `requestChange` → `projectsService.getById`. El cliente, al recibir un error, nunca añade el mensaje al historial y el test no lo encuentra.

Se envolvió la llamada a `changeHandler` en `try/catch` en `messages.service.js`, con registro del error en servidor. El mensaje queda persistido y el POST responde 201; la revisión pasa a ser un efecto secundario best-effort. `requestChange` ya comprueba `landingExists` y devuelve `null` cuando el proyecto no tiene landing, así que no se generan revisiones en ese caso y no hizo falta tocarlo.

No se modificaron tests ni se añadieron datos previos a la BD. No se tocó el cliente: el error no estaba en la elección de `changeProjectId`, sino en la propagación del fallo de la revisión al POST.

## Por qué
La conducta exigida es que un mensaje normal del propietario siempre se guarde y aparezca, que solo se genere revisión si hay landing y que un fallo de la revisión no pierda el mensaje ni devuelva 500/404. La causa raíz era el acoplamiento entre el guardado del mensaje y la revisión en la misma petición; separarlos con `try/catch` es el cambio mínimo que cumple las tres condiciones. Se descartó debilitar los E2E o precargar datos, y se descartó cambiar la selección de proyecto del cliente porque no era el origen del fallo.

## Archivos
- leído: tests/e2e/base.spec.js
- leído: src/server/modules/messages/messages.service.js
- leído: src/server/modules/orchestration/orchestration.service.js
- leído: src/client/views/CeoChatView.vue
- leído: src/client/stores/agency.store.js
- modificado: src/server/modules/messages/messages.service.js
- creado: docs/planes/002-landing-3d/logs/logs_implementador/011_fix-chat-ci.md

## Resultado
Criterio de aceptación: cumplido. Reproducción antes del arreglo: POST 404 con el mensaje guardado en BD. Después: POST 201 y mensaje visible. Verificaciones en local con `agency_ci_test` vacía: `npm run test:backend` 23/23, `npm run test:e2e` 3/3 (INT-001 incluido) con `CI=1`, y `npm run build` correcto. `node --check` del archivo modificado correcto.

## Problemas y pendientes
Se detuvo el servidor de desarrollo del proyecto que ocupaba el puerto 3000 (PID 33032, `node src/server/index.js`) para que Playwright levantara el suyo propio con `CI=1`; avisar al propietario si lo necesitaba en marcha. Queda pendiente el resultado de la CI de `main` tras el merge y el cambio de rama por defecto en GitHub a `main`.
