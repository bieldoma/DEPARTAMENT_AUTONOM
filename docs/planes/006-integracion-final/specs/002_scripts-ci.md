# T002 — Scripts finales, build de producción y CI

- Plan: 006-integracion-final
- Tarea: T002
- Subagente: implementador

## Objetivo

Dejar el build de producción y la CI en verde.

## Archivos

- `package.json`
- `src/server/app.js` (servir `dist/client` y la oficina)
- `.github/workflows/ci.yml` (solo si falta algo)

## Pasos

1. `npm run build` genera `dist/client` (Vue) y copia `src/game` y `public/assets`.
2. `npm start` sirve la API, la interfaz y la oficina desde `dist/`.
3. Comprobar que la CI ejecuta `npm run test:backend` y `npm run test:e2e` sin fallos.
4. Documentar en el log los comandos y resultados.

## Criterio de aceptación

- `npm run build` y `npm start` sirven la app completa; la CI pasa en verde.

## Límites

- No cambiar los nombres de los scripts de la CI. No escribir tests.
