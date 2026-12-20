# 006 — Plantilla de landing con Three.js

- Plan: 002-landing-3d
- Tarea: T004
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Se creó la plantilla de landing en `templates/landing/` con cabecera, hero con canvas 3D, servicios y contacto, estilos propios y una escena Three.js r180 con cámara, dos luces, bucle de render y `GLTFLoader`. La escena muestra una geometría de reserva (toroide) mientras no haya `.glb`, y sustituye esa geometría por el modelo cargado cuando el marcador apunta a un archivo válido, centrándolo y escalándolo a la escena.

Marcadores admitidos (se sustituyen por texto/ruta en T005): `{{NOM_EMPRESA}}`, `{{TITOL_HERO}}`, `{{TEXT_HERO}}`, `{{SERVEI_1}}`, `{{SERVEI_2}}`, `{{SERVEI_3}}`, `{{CONTACTE}}` y `{{MODEL_GLB}}` (en el atributo `data-model` del canvas). Los textos fijos de la plantilla están en catalán.

## Por qué

- Three.js se carga con un `importmap` fijado a `three@0.180.0` desde jsDelivr: la plantilla se copia tal cual a `storage/projects/<id>/landing/` y no pasa por el build de Vite ni por `node_modules`, así que no requiere añadir dependencias a `package.json` ni modificar el servidor. Se descartó vendorizar los módulos (~720 KB de código de terceros) y un CDN sin fijar de versión.
- La geometría de reserva evita depender del `.glb` de T003, que sigue bloqueada; el modelo llega por marcador desde el flujo de T005.
- `<link rel="icon" href="data:,">` evita el 404 de `/favicon.ico` al abrir la plantilla con un servidor estático y, con él, errores de consola ajenos a la escena.

## Archivos

- creado: `templates/landing/index.html`
- creado: `templates/landing/styles.css`
- creado: `templates/landing/scene.js`
- creado: `docs/planes/002-landing-3d/logs/logs_implementador/006_landing-threejs.md`
- leídos: `AGENTS.md`, `workflow.md`, `convenciones.md`, spec T004, `plan.md`, `estructura-sprint-2.md`, referencias de `codigo-biel` y `git-flow-plan`, `vite.config.js`, `src/server/app.js` y logs previos del plan

## Resultado

Criterio de aceptación: cumplido en la verificación local. `node --check templates/landing/scene.js` sin errores y sin patrones prohibidos (`=>`, `...`, `.forEach`, `.find`, ternarios). Con Playwright (Chromium headless, servidor estático temporal) se abrieron dos variantes:

- `http://localhost:4178/index.html` (marcador `{{MODEL_GLB}}` sin sustituir): `<canvas>` presente, 550×478, contexto WebGL2, 0 errores de consola; captura con el toroide 3D visible.
- `http://localhost:4179/index.html` (marcador sustituido por un `.glb` temporal de 676 bytes generado solo para la comprobación): mismo canvas WebGL2, 0 errores de consola; captura con el triángulo del modelo en escena, lo que confirma que `GLTFLoader` y su import relativo funcionan.

Los scripts temporales, servidores, capturas y el `.glb` de prueba se crearon fuera del repo o se eliminaron; no se escribieron tests (corresponden a T008). No se incluyeron en el commit los cambios ajenos sin commitear presentes en el árbol (`plan.md` y logs de otros roles).

## Problemas y pendientes

- El `.glb` real de T003 aún no existe; la plantilla queda lista para recibirlo por `{{MODEL_GLB}}` cuando T005 ensamble el flujo.
- T005 debe sustituir los marcadores y copiar los tres archivos a `storage/projects/<id>/landing/`; esta tarea no modifica el flujo ni el servidor.
- La plantilla depende de jsDelivr en tiempo de carga; si el entorno de ejecución no tiene acceso a la CDN, habría que vendorizar Three.js (decisión registrada arriba).
