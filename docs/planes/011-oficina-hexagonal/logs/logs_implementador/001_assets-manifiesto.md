# 001 — Assets, manifiesto v4 y contenedor a pantalla completa

- Plan: 011-oficina-hexagonal
- Tarea: T003
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-22
- Intento: 1 de 2

## Qué se hizo

1. Creación de la rama `plan/011-oficina-hexagonal` desde `main` (no existía). El árbol de trabajo ya tenía cambios ajenos sin commitear (`memoria.md`, un log del plan 006, la carpeta del plan 011 y `outputs/`): `git switch -c` los conservó sin pérdida y no se han añadido al commit.
2. Copia de las 8 salas de T001 desde `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\` a `public/assets/rooms-iso/` con los nombres de la spec.
3. Copia y normalización de los 4 sprites fijos del CEO a `public/assets/sprites/agents/ceo/`; composición de las 16 celdas de 256×256 en `ceo-mover.png` (1024×1024, filas down/left/right/up, pegado 1:1 sin reescalado). Script Pillow temporal ejecutado desde `%TEMP%`, sin dejar scripts en el repo.
4. Normalización del fondo de las 5 imágenes del CEO a magenta plano exacto `#FF00FF` y borrado de la sombra de suelo con la regla del log de agente-comfy (`r > 110 && r-g > 25 && b-g > 15`). Inspección visual de `ceo-down`, `ceo-left`, `ceo-up` y `ceo-mover`: piel, camisa, silla y ruedas intactos, sin halo; no hizo falta endurecer el umbral.
5. Borrado de los 9 PNG sueltos listados en `outputs/` (los únicos presentes; todos de `fetch_outputs` de T001).
6. Manifiesto a v4: `roomHeight` 380, `rooms` con 8 ids, `ceo` con 5 rutas y `notes` reescrito; `agents`, `tiles`, `furniture`, `animations`, `animationNames`, `animationGrid`, `characterHeight`, `imageSize`, `directions` y `defaultDirection` intactos.
7. Bloque `<style scoped>` en `OfficeView.vue`: `.oficina` y `#office-canvas` fijos a 100vw × 100dvh con `inset: 0` y `overflow: hidden`, canvas `display: block` al 100 %, título y mensajes como superposición legible con `z-index: 10`. Sin cambios en `<script setup>` ni en `src/game`.

## Por qué

- Las salas se copian sin procesar porque la spec solo pide normalizar los 5 sprites del CEO; el chroma-key lo sigue haciendo Phaser.
- Se usa la regla de color del log de T002 en lugar de un umbral propio para no recortar piel ni gris de la silla; la revisión visual confirmó que el umbral normal basta.
- Se añadió `class="oficina-missatge"` a los dos `<p>` para poder posicionarlos sobre el canvas sin tocar la lógica ni los textos en catalán.
- Phaser usa `Scale.FIT` dentro del contenedor: al fijar el contenedor a toda la ventana, el canvas se escala al máximo dentro de ella sin distorsión.

## Archivos

- leído: `docs/planes/011-oficina-hexagonal/specs/003_assets-manifiesto.md`
- leído: `workflow.md`
- leído: `.opencode/skills/git-flow-plan/references/ramas-commits.md`
- leído: `.opencode/skills/git-flow-plan/references/merge-ci.md`
- leído: `.opencode/skills/codigo-biel/references/modulos-imports.md`
- leído: `.opencode/skills/codigo-biel/references/bucles-funciones.md`
- leído: `.opencode/skills/codigo-biel/references/prohibiciones-ejemplos.md`
- leído: `.opencode/skills/vue3-pinia/references/componentes-vue.md`
- leído: `.opencode/skills/vue3-pinia/references/stores-servicios.md`
- leído: `docs/planes/011-oficina-hexagonal/logs/logs_agente-comfy/004_sprites-ceo-intento-3.md`
- leído: `src/game/main.js`, `src/game/config.js`, `package.json`
- creado: `public/assets/rooms-iso/sala-reuniones.png`
- creado: `public/assets/rooms-iso/departamento-analisis.png`
- creado: `public/assets/rooms-iso/departamento-creativo.png`
- creado: `public/assets/rooms-iso/departamento-desarrollo.png`
- creado: `public/assets/rooms-iso/departamento-calidad.png`
- creado: `public/assets/rooms-iso/departamento-entregas.png`
- creado: `public/assets/rooms-iso/departamento-diseno-3d.png`
- creado: `public/assets/rooms-iso/ceo-office.png`
- creado: `public/assets/sprites/agents/ceo/ceo-down.png`
- creado: `public/assets/sprites/agents/ceo/ceo-left.png`
- creado: `public/assets/sprites/agents/ceo/ceo-right.png`
- creado: `public/assets/sprites/agents/ceo/ceo-up.png`
- creado: `public/assets/sprites/agents/ceo/ceo-mover.png`
- modificado: `public/assets/office-manifest.json`
- modificado: `src/client/views/OfficeView.vue`
- eliminado: `outputs/c60ed96b_000.png`, `outputs/a0e05088_000.png`, `outputs/460d7525_000.png`, `outputs/78df5e9f_000.png`, `outputs/1a1ef457_000.png`, `outputs/a27c8e25_000.png`, `outputs/92113886_000.png`, `outputs/c8ede8b6_000.png`, `outputs/e514381b_000.png`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_implementador/001_assets-manifiesto.md`

## Resultado

Criterio de aceptación: cumplido — motivo: verificación con script temporal fuera del repo → JSON válido, `version` 4, `roomHeight` 380, 8 claves en `rooms`, 5 en `ceo`, las 10 claves v3 comparadas contra `HEAD` sin cambios, 104 rutas del manifiesto existentes en disco, 8 + 5 = 13 PNG en su carpeta y esquina `(255, 0, 255)` en los 5 sprites del CEO. `npm run build` termina correctamente (58 módulos, CSS compilado). `#office-canvas` queda `fixed; inset: 0; width: 100vw; height: 100dvh` con `overflow: hidden` y el canvas a `display: block; width/height: 100 %`; título y mensajes por encima con `z-index: 10`. No se ha abierto `/office` con navegador (Playwright es del tester), así que la comprobación visual en navegador queda para T007.

## Problemas y pendientes

- Quedan sin commitear, por no pertenecer a esta tarea, `docs/informacion_proyecto/memoria.md`, el log `docs/planes/006-integracion-final/logs/logs_implementador/001_arranque-local.md` y el resto de specs/logs del plan 011 (el orquestador decide cuándo se incorporan).
- Pendiente de que el tester valide en navegador el tamaño real de `#office-canvas` y del canvas a distintas resoluciones; Phaser `FIT` mantiene la proporción 960×640, por lo que puede haber bandas laterales en pantallas 16:9.
- El chunk de Phaser supera 500 kB (aviso de Vite), sin impacto en esta tarea.
