# 009 — Frontend Vue 3 + Pinia: base de gestión

- Plan: 001-fundacion-agencia
- Tarea: T009
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo

Interfaz de gestión Vue 3 + Pinia completa: `api.js` (fetch a `/api`, envoltorio `{ data }` y errores en catalán), `ws.js` (reconexión con backoff y jitter), `useWebSocket.js`, store `agency.store.js` con agentes, departamentos, proyectos, tareas, conversación CEO, mensajes y actividad, y las cuatro vistas (Dashboard, Agents, Projects, CeoChat). Projects crea proyectos y tareas; CeoChat envía y muestra mensajes. Las cuatro vistas se alimentan del store y reaccionan a `task.updated`, `project.updated`, `agent.updated`, `message.created`, `approval.created` y `approval.resolved`.

Además, Express sirve `dist/client` con fallback a `index.html` (excepto `/api` y `/ws`), `vite.config.js` proxeia `/api` y `/ws` (ws: true) a `http://localhost:3000`, y `playwright.config.js` ejecuta `npm run build && npm run start` antes de la e2e.

## Por qué

- **Enrutado propio en `router/index.js`**: `vue-router` no figura en `package.json` ni en `stack.md`; la spec exige el archivo, no la librería. Un router mínimo con History API cubre las cuatro rutas (`/`, `/agents`, `/projects`, `/ceo-chat`, con alias `/chat`, `/chat-ceo` y `/dashboard`) sin añadir dependencias ni red de instalación. Actualiza `document.title`, enfoca `main` al cambiar de ruta y mantiene enlaces `<a href>` reales.
- **Estático en Express**: Playwright usa `baseURL: http://localhost:3000`, donde solo escuchaba Express; sin build servido, las vistas no cargaban. El fallback excluye `/api` y `/ws` para no tapar las rutas reales ni el WebSocket.
- **`npm run build && npm run start` en webServer**: la CI no ejecuta build antes de `test:e2e`; hacerlo en el propio webServer garantiza que `dist/client` exista tanto en CI como en local.
- **Proxy en Vite**: `npm run dev` levanta Vite en 5173 y Express en 3000; el proxy hace que la API y el WS también funcionen desde 5173.
- **Sin Phaser**: ningún archivo de `src/client` importa Phaser; la oficina virtual queda fuera del alcance.

## Archivos

- creado: `src/client/main.js`
- creado: `src/client/App.vue`
- creado: `src/client/router/index.js`
- creado: `src/client/services/api.js`
- creado: `src/client/services/ws.js`
- creado: `src/client/composables/useWebSocket.js`
- creado: `src/client/stores/agency.store.js`
- creado: `src/client/views/DashboardView.vue`
- creado: `src/client/views/AgentsView.vue`
- creado: `src/client/views/ProjectsView.vue`
- creado: `src/client/views/CeoChatView.vue`
- creado: `src/client/utils/labels.ca.js`
- creado: `src/client/utils/format.js`
- modificado: `src/client/index.html` (lang `ca`, salto al contenido, estilos accesibles)
- modificado: `src/server/app.js` (static + fallback SPA)
- modificado: `vite.config.js` (proxy `/api` y `/ws`)
- modificado: `playwright.config.js` (webServer con build previo)
- leído: spec T009, plan 001, módulo `frontend`, convenciones, `workflow.md`, referencias de `codigo-biel`, `vue3-pinia`, `websockets-ws`, `accesibilidad-web`, `git-flow-plan` y `arquitectura-express-modular`
- leído: contratos de `agents`, `projects`, `messages` y `core`, `app.js`, `index.js`, migración 001 y configuración de Vite/Playwright/CI

## Resultado

Criterio de aceptación: cumplido por verificación indirecta. `npm run build` termina sin errores; con Express arrancado, `GET /` y `GET /projects` devuelven el HTML (200) y el bundle `/assets/index-*.js` se sirve como `text/javascript`; `GET /api/health`, `/api/agents`, `/api/departments`, `/api/projects`, `/api/conversations` y `/api/activity` devuelven datos reales (200); un cliente `ws` recibe `{"type":"hello"}` de `/ws`. `node --check` pasa en todos los JS nuevos y no hay `=>`/spread/`.find`/`.forEach`/ternarios en el código escrito. No se encontró `Phaser` en `src/client`.

No se pudo comprobar el renderizado real en navegador porque Playwright MCP está denegado al implementador; T010 lo hará con Playwright. Para la comprobación local se sobreescribió `DATABASE_URL` en el comando de arranque (la variable del entorno apuntaba a otra base de datos); no se cambió ningún archivo de configuración ni secreto.

## Problemas y pendientes

- T010 debe ejecutar los tests Playwright sobre las cuatro vistas; no se han escrito tests en esta tarea.
- La CI de GitHub no se ejecutó localmente; `playwright.config.js` y la ruta estática quedan listas para que `npm run test:e2e` arranque con el build hecho.
- Las autorizaciones siguen sin interfaz (plan 004) y la oficina virtual no se ha tocado (plan 003).
