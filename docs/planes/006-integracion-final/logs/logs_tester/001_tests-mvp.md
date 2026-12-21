# 001 — Tests E2E completos del MVP (INT-006)

- Plan: 006-integracion-final
- Tarea: T003
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 2

## Qué se hizo

Se creó `tests/e2e/mvp.spec.js` con el recorrido `INT-006` de extremo a extremo del MVP:
encargo (prompt de empresa) → landing 3D → oficina → reunión → autorización → entrega. Comprueba en cada paso el estado visible y que no hay errores de consola ni de página, y limpia en `afterEach` todo lo que crea (proyecto, reunión, autorización, conversaciones del CEO, eventos, notificaciones, carpeta de `storage/projects` y estados de los agentes semilla).

Pasos y comprobaciones del `INT-006`:

1. **Encargo**: en `/ceo-chat` rellena «Encàrrec de l'empresa» y pulsa «Llançar l'encàrrec»; espera el `POST /api/encargos` 200, comprueba que el proyecto nace `delivered` con la landing `storage/projects/<id>/landing` y modelo `../3d/model.glb`, el aviso «Encàrrec (acceptat|lliurat)» y el mensaje del propietario en la conversación.
2. **Landing 3D**: copia el fixture `model.glb` a `storage/projects/<id>/3d/` y abre la landing con un servidor estático (como `INT-002`): título y `h1` = prompt, secciones Serveis i Contacte, canvas con `data-model="../3d/model.glb"`, modelo servido con 200, buffer WebGL > 300 y versión WebGL no vacía.
3. **Oficina**: abre `/office`; `GET /api/office/state` con 6 jefes con sprite; canvas Phaser 960×640 visible; clic en el sprite de «Jefe de Análisis» (165, 356) abre «Fitxa de l'agent» con su nombre y «Departament: Análisis»; vuelve a la oficina.
4. **Reunión**: en `/meetings` crea la reunión (objetivo, motivo, contexto, participantes «Jefe de Análisis» y «Jefe Creativo»), comprueba detalle «Oberta», participantes, mensaje de chat con remitente, cierre con conclusiones/decisiones y tarea resultant del proyecto del encargo, y estado «Estat: Tancada» con conversación de solo lectura.
5. **Autorización**: crea por API una autorización `publish` del proyecto para «Jefe de Entregas» (no hay formulario de alta en la interfaz) y en `/approvals` ve la tarjeta pendiente con agente, pulsa «Aprovar» y comprueba «Aprovada» sin botón «Aprovar».
6. **Entrega**: en `/deliverables` elige el proyecto del encargo, añade un documento «Acta» y lo valida (aparece «Validat per: Jefe de Calidad»), añade un lliurable y lo marca «Lliurar» → «Estat: Lliurat».

Además se ejecutó la batería de backend (`npm run test:backend`) sobre BD fresca y la suite E2E completa (8 tests) sobre otra BD fresca.

## Por qué

- Playwright MCP no está disponible en la sesión; siguiendo el encargo y el precedente del plan 005, la verificación se hace con la API de Playwright a través del test versionado `tests/e2e/mvp.spec.js`.
- El puerto 3000 está ocupado por el backend del propietario (PID 33908, BD `agency`) y no se tocó; la ejecución local se hizo en el puerto 3100 con un config temporal en `tests/e2e/` (`playwright.local.tmp.config.js`, `reuseExistingServer: false`, `PORT=3100`), borrado al terminar. No se modificó `playwright.config.js`.
- El backend no sirve `storage/` y la SPA no tiene enlace a la landing: igual que `INT-002`, la landing se abre con un servidor estático mínimo del directorio del proyecto. El runner de prueba no genera `3d/model.glb`; se copia el fixture como en `INT-002`.
- Los specs E2E leen `DATABASE_URL` si existe; se exportó el de las BD temporales y se usó `TEST_DATABASE_URL` en backend para no tocar `agency` ni `agency_test`.
- Se usó «Jefe de Entregas» (agente semilla) para la autorización porque el store ya lo conoce desde el montaje; el `afterEach` restaura los agentes semilla a `available`.

## Archivos

- creado: `tests/e2e/mvp.spec.js`
- creado: `docs/planes/006-integracion-final/logs/logs_tester/001_tests-mvp.md`
- temporal (borrado): `tests/e2e/playwright.local.tmp.config.js`
- leído: `playwright.config.js`, `package.json`, `.github/workflows/ci.yml`, `vitest.config.js`, `tests/backend/helpers/db.js`, `tests/e2e/base.spec.js`, `tests/e2e/gestion.spec.js`, `tests/e2e/landing-3d.spec.js`, `tests/e2e/office.spec.js`, `tests/e2e/office-anim.spec.js`, `src/server/app.js`, `src/server/index.js`, `src/server/config/env.js`, migraciones `src/server/db/migrations/*.sql`, módulos `orchestration`, `projects`, `meetings`, `approvals`, `deliverables`, `office`, `design`, `design-3d`, vistas `CeoChatView.vue`, `ProjectsView.vue`, `MeetingsView.vue`, `MeetingDetailView.vue`, `ApprovalsView.vue`, `DeliverablesView.vue`, `OfficeView.vue`, `AgentDetailView.vue`, `SettingsView.vue`, `App.vue`, router, `agency.store.js`, `office.store.js`, `labels.ca.js`, `templates/landing/*`, `src/game/**`, skills `vitest`, `playwright-e2e`, `accesibilidad-web` y `codigo-biel`, logs `001_arranque-local.md`, `002_t001-dashboard-config.md`, `003_t002-scripts-ci.md` y `logs_tester/001_tests-sprint-5.md` (plan 005).

## Resultado

Criterio de aceptación: **cumplido** (`INT-006` pasa de extremo a extremo y la batería de backend sigue en verde).

Comandos y resultados:

- `node --check tests/e2e/mvp.spec.js` → OK; sin `=>`, spread, `.find`, `.forEach`, ternarios; el único `...` está en el texto visible «Carregant documentació i lliurables...».
- `docker exec agency-pg psql -U agency -d postgres -c "CREATE DATABASE agency_t006_backend_test OWNER agency"` y BD `agency_t006_e2e_test` → creadas; borradas y comprobado que `agency_test` queda como estaba.
- `$env:TEST_DATABASE_URL='postgres://agency:agency@localhost:5432/agency_t006_backend_test'; $env:DATABASE_URL='...'; npm run test:backend` → **16 archivos, 56 tests pasados**, `EXITCODE=0`.
- `npm run build` → `✓ 56 modules transformed`, `dist/client/index.html` y `assets/index-B5OVYvFF.js`; `EXITCODE=0`.
- `$env:DATABASE_URL='postgres://agency:agency@localhost:5432/agency_t006_e2e_test'; npx playwright test mvp.spec.js --config=tests/e2e/playwright.local.tmp.config.js --reporter=list` → **1 passed (8.6s)** (primera pasada antes de ajustar la limpieza de conversaciones: 1 passed, 20.3s).
- Suite E2E completa con el mismo config sobre BD fresca: `npx playwright test --config=tests/e2e/playwright.local.tmp.config.js --reporter=list` → **8 passed (48.3s)**: base (1), gestión (2), landing-3d (2), mvp (1), office-anim (1) y office (1).
- Limpieza comprobada tras ejecutar solo `mvp.spec.js` en BD fresca: `projects=0, meetings=0, approvals=0, events=0, notifications=0, conversations=0, messages=0, docs=0, deliverables=0, tasks=0, agents_non_available=0`. `storage/projects` conserva solo sus 5 carpetas previas; no quedan listeners en :3100 ni BD `agency_t006_*`.

### Verificación de interfaz · INT-006 · 2026-12-21

- Rol: tester
- URL: `http://localhost:3100` (Express sirviendo `dist/client` con la BD fresca `agency_t006_e2e_test`), landing en `http://127.0.0.1:<puerto aleatorio>/landing/index.html`.
- Criterio: recorrido completo del MVP (encargo → landing 3D → oficina → reunión → autorización → entrega) con estado visible y sin errores de consola.
- Pasos: 1) `/ceo-chat`, rellenar «Encàrrec de l'empresa» = «Empresa de jardins <sufijo>», pulsar «Llançar l'encàrrec»; 2) copiar fixture `model.glb` a `storage/projects/<id>/3d/`, servir el proyecto y abrir `/landing/index.html`; 3) `/office`, esperar canvas, clic en «Jefe de Análisis» (165, 356), comprobar «Fitxa de l'agent», pulsar «Torna a l'oficina»; 4) `/meetings`, crear reunión con dos participantes, enviar mensaje, añadir tarea resultant del proyecto y «Tanca la reunió»; 5) crear autorización `publish` por API y en `/approvals` pulsar «Aprovar»; 6) `/deliverables`, seleccionar proyecto, añadir documento y «Validar», añadir lliurable y «Lliurar».
- Esperado: mensajes y estados en catalán de cada paso (encàrrec acceptat/lliurat, canvas WebGL con modelo 200, canvas Phaser con fitxa, reunió tancada amb tasca resultant, autorització aprovada, document validat i lliurable lliurat) y `consoleErrors=[]`, `pageErrors=[]` en cada paso.
- Observado: `INT-006` pasa en las tres ejecuciones (solo y en la suite); en la BD de prueba no quedan filas del test y no hubo errores de consola ni de página.
- Veredicto: PASA.

## Problemas y pendientes

- No hay fallos de aplicación imputables a T003.
- Observación (no se corrige la app): la landing 3D generada no es accesible desde la interfaz de gestión (sin enlace en la SPA y Express no sirve `storage/`); el E2E la abre con servidor estático como `INT-002`. El runner de prueba no crea `3d/model.glb`, así que el E2E copia el fixture de `INT-002`. Si se quiere ver la landing desde la app, requiere spec aparte.
- Observación (no se corrige la app): las autorizaciones no tienen formulario de alta en la interfaz; el E2E las crea por API (como `INT-004`) y las resuelve en `/approvals`.
- Aviso de entorno: :3000 ocupado por el backend del propietario (PID 33908) y :5173/:5174 por Vite ajeno/propio; no se tocaron. Para reproducir en local, crear BD `*_test` fresca, exportar `TEST_DATABASE_URL`/`DATABASE_URL`, crear un config temporal como el descrito en :3100 y borrarlo al terminar. En CI aplica `playwright.config.js` sin cambios.
- Aviso menor de la suite (ajena a `mvp.spec.js`): `landing-3d.spec.js` (T007) deja una conversación «Xat amb el CEO»; comprobado ejecutando ese spec solo.
