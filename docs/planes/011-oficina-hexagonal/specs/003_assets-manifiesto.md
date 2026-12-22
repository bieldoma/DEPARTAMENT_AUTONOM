# T003 — Assets, manifiesto v4 y contenedor a pantalla completa

- Plan: 011-oficina-hexagonal
- Tarea: T003
- Subagente: implementador

## Objetivo

Colocar en el proyecto las imágenes de T001 y T002, actualizar `public/assets/office-manifest.json` y hacer que el contenedor del canvas de la oficina ocupe toda la pantalla.

## Contexto

- Las rutas de salida las devuelve el agente-comfy en los logs de T001 y T002.
- El manifiesto actual es v3 (`public/assets/office-manifest.json`): `agents`, `tiles`, `furniture`, `animations`.

## Pasos

1. Copiar las 8 salas a `public/assets/rooms-iso/` con los nombres: `sala-reuniones.png`, `departamento-analisis.png`, `departamento-creativo.png`, `departamento-desarrollo.png`, `departamento-calidad.png`, `departamento-entregas.png`, `departamento-diseno-3d.png`, `ceo-office.png`.
2. Copiar los 5 sprites del CEO a `public/assets/sprites/agents/ceo/`: `ceo-down.png`, `ceo-left.png`, `ceo-right.png`, `ceo-up.png`, `ceo-mover.png`.
3. En `office-manifest.json` subir `version` a 4 y añadir:
   - `roomHeight`: 380 (altura en px con la que Phaser dibuja cada sala).
   - `rooms`: objeto id → ruta, con las claves `meeting-room`, `department-1`, `department-2`, `department-3`, `department-4`, `department-5`, `department-6`, `ceo-office`.
     - `meeting-room` → `/assets/rooms-iso/sala-reuniones.png`
     - `department-1` → `departamento-analisis.png`; `department-2` → `departamento-creativo.png`; `department-3` → `departamento-desarrollo.png`; `department-4` → `departamento-calidad.png`; `department-5` → `departamento-entregas.png`; `department-6` → `departamento-diseno-3d.png`
     - `ceo-office` → `/assets/rooms-iso/ceo-office.png`
   - `ceo`: `{ "down": "...", "left": "...", "right": "...", "up": "...", "mover": "/assets/sprites/agents/ceo/ceo-mover.png" }`.
4. Mantener intactos `agents`, `tiles`, `furniture`, `animations`, `animationGrid`, `animationNames` y `characterHeight`; actualizar `notes` explicando v4.
5. No borrar los tilesets ni assets antiguos.
6. En `src/client/views/OfficeView.vue` (hoy sin CSS propio): con un bloque `<style scoped>`, hacer que `#office-canvas` ocupe toda la ventana — `position: fixed; inset: 0; width: 100vw; height: 100dvh;` — y que el canvas de Phaser que contiene llene el 100 % de su ancho y alto (`#office-canvas canvas { display: block; }`). El título `#oficina-titol` y los mensajes de carga/error se mantienen legibles como superposición (posicionados encima del canvas, con `z-index` superior) o el título pasa a `visually-hidden`; sin barras de desplazamiento.

## Archivos

- Crear: `public/assets/rooms-iso/*.png`, `public/assets/sprites/agents/ceo/*.png`.
- Modificar: `public/assets/office-manifest.json`, `src/client/views/OfficeView.vue`.

## Criterio de aceptación

- Los 13 PNG están en su carpeta y el manifiesto es JSON válido con todas las rutas existentes en disco; el resto de claves v3 sin cambios.
- Al abrir `/office`, `#office-canvas` ocupa toda la ventana (100vw × 100dvh) sin barras de desplazamiento y el canvas la llena.

## Límites

- No tocar `src/game` ni el backend.
