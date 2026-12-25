# 002 — Tests del plan (intento 2)

- Plan: 011-oficina-hexagonal
- Tarea: T007
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-25
- Intento: 2 de 2

## Qué se hizo

- Consultados los logs de GitHub Actions del run #115 (`51837958041`, job `160261821362`) con `gh run view 51837958041 --log-failed`: `npm ci` y `npm run test:backend` pasaron; `npm run test:e2e` falló con 8/9 tests y el único rojo fue `tests/e2e/office-anim.spec.js` (INT-005), en `selectSubagentSprite` (`Expected: "/agent"`, `Received: "/office"`, timeout de 20000 ms).
- Reproducido el fallo en Linux con la imagen oficial `mcr.microsoft.com/playwright:v1.66.1-noble`, `CI=true`, PostgreSQL 17 limpio y `--cpus 2` (el fallo salió 3 de 5 repeticiones; antes, sin limitar CPU, pasaba 10/10). Diagnosticado con trazas temporales en un contenedor desechable: el sprite del subagente sí existía en `(300, 252)` y el clic abría `/agent`, pero el sondeo de `expect.poll` volvía a ejecutarse durante la navegación SPA a `/agent`; el canvas desaparecía y `canvas.boundingBox()` esperaba a que el elemento existiera hasta agotar el timeout de 20 s del poll, aunque la navegación ya se había completado.
- Corregido en los helpers de clic de `office-anim.spec.js`, `office.spec.js` y `mvp.spec.js`: nuevo `readCanvasBox(page)` que lee la caja del canvas con `page.evaluate` sin esperar a que exista (devuelve `null` si ya no está) y devuelve el `pathname` actual cuando el canvas ha desaparecido; así el siguiente reintento ve `/agent` y el poll termina. El clic, las coordenadas, las esperas y las aserciones no cambian.
- Verificado en Linux con CPU limitada (`--cpus 2`, `CI=true`): `office-anim.spec.js --repeat-each=10` → 10/10 en verde; `npm run test:e2e` completo → 9/9 en verde. Verificado también en Windows local: backend 57/57 y E2E 9/9.

## Por qué

- La causa raíz era del test, no de `src/game`: tras el clic que navega a `/agent`, el canvas de la oficina se desmonta y `canvas.boundingBox()` (auto-espera de Playwright) bloquea el callback de `expect.poll` hasta su propio timeout; en CI y con CPU cargada la navegación tarda más que el primer intervalo del poll y el fallo es intermitente.
- Leer la caja con `document.querySelector` en `page.evaluate` elimina la auto-espera y mantiene el comportamiento verificado: si el sprite no está donde toca, se sigue reintentando el clic con la misma transformación mundo→pantalla hasta el timeout original de 20 s.
- Se aplica la corrección a los tres helpers de clic con la misma estructura (`office-anim`, `office`, `mvp`) porque compartían el mismo patrón y podían fallar por la misma carrera; no se ha tocado código de aplicación ni assets.
- Se comprobó que el fallo no depende de datos: en Linux con base limpia y CPU limitada el test original fallaba 3/5 veces; con la corrección, 10/10. En la primera repetición local con CPU limitada, tras un fallo temporal de un debug, quedaron filas de prueba y los fallos siguientes fueron por huecos de subagente ocupados; se limpió la BD y se repitió con datos limpios antes de validar.

## Archivos

- modificado: `tests/e2e/office-anim.spec.js`
- modificado: `tests/e2e/office.spec.js`
- modificado: `tests/e2e/mvp.spec.js`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_tester/002_tests-plan-intento-2.md`
- leído: `docs/planes/011-oficina-hexagonal/specs/007_tests.md`, `docs/planes/011-oficina-hexagonal/logs/logs_revisor/001_revision-final.md`, `.github/workflows/ci.yml`, `playwright.config.js`, `tests/e2e/office-anim.spec.js`, `tests/e2e/office.spec.js`, `tests/e2e/mvp.spec.js`, `src/game/scenes/OfficeScene.js` (diagnóstico en contenedor desechable)

## Resultado

Criterio de aceptación: cumplido — causa del fallo E2E en CI identificada y corregida en `tests/`; suite E2E completa en verde en condiciones de CI simuladas (Linux, `CI=true`, PostgreSQL limpio, CPU limitada) y en local; backend en verde.

### Comandos y resultados

- `gh run view 51837958041 --log-failed` → fallo único: `tests/e2e/office-anim.spec.js:94` `selectSubagentSprite`, `Expected: "/agent"`, `Received: "/office"`, timeout 20000 ms; 8 passed, 1 failed.
- `node --check` en `office-anim.spec.js`, `office.spec.js` y `mvp.spec.js` → OK.
- Reproducción Linux (contenedor `mcr.microsoft.com/playwright:v1.66.1-noble`, `CI=true`, `DATABASE_URL`/`TEST_DATABASE_URL` a PostgreSQL limpio, `--cpus 2`):
  - Antes del arreglo: `npx playwright test tests/e2e/office-anim.spec.js --repeat-each=5` → 3 failed / 2 passed, mismo error `/agent` vs `/office`.
  - Después: `npx playwright test tests/e2e/office-anim.spec.js --repeat-each=10` → `10 passed (1.8m)`.
  - Suite completa: `npm run test:e2e` → `9 passed (1.3m)`.
- Windows local:
  - `npm run test:backend` → `Test Files 17 passed (17)`, `Tests 57 passed (57)` (hubo una pasada previa con choque de datos entre tests backend en paralelo que pasó al repetir; no afecta a este arreglo).
  - `npm run test:e2e` (con `DATABASE_URL=postgres://agency:agency@localhost:5432/agency_test`) → `9 passed (1.2m)`.

## Problemas y pendientes

- Queda para el implementador commitear y pushear este arreglo en `plan/011-oficina-hexagonal` y esperar la CI en verde antes de la nueva revisión T008.
- Observación no bloqueante ya conocida: el entorno local tiene `DATABASE_URL` del shell apuntando a otra base; los E2E se ejecutaron con `DATABASE_URL` de `agency_test`. En CI el workflow usa el PostgreSQL de servicio.
