# 003 — Revisión final del ajuste directo de la oficina (pre-merge)

- Plan: 003-oficina-base (ajuste directo posterior, rama `ajuste/oficina-sprites`)
- Tarea: ajuste directo de sprites por dirección y assets/escenas de salas (sin TXXX propio)
- Agente: revisor (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1 de 1 (revisión final antes del merge a `main`)

## Qué se hizo

Revisé el ajuste directo completo de la rama `ajuste/oficina-sprites` contra los logs que hacen de spec (`logs_orquestador/005`–`010`, `logs_implementador/006`–`013`, `logs_comfy/002`–`006`, `logs_tester/002`, `logs_phaser/006`), `AGENTS.md`, `convenciones.md` y las referencias de `revision-codigo`, `codigo-biel`, `seguridad-node-express` y `git-flow-plan`.

El shell está denegado (`Permission denied: shell`), como en las revisiones 001 y 002: no ejecuté `git status`, `git diff` ni tests. La revisión se basó en la lectura directa del working tree (que el encargo sitúa en esta rama) y en la API pública de GitHub en solo lectura: `branches/ajuste/oficina-sprites` (head `209214daba262673599127fc4eb4205bfd276ffb`, mensaje «chore(office): cierra ajuste de oficina y elimina variantes descartadas», padre `e6e7aae`), `compare/main...ajuste/oficina-sprites` (base `a426f38`, `ahead_by 9`, `behind_by 0`) y `commits/209214d/check-runs`.

Contrasté los dos manifiestos con los PNG reales en disco, leí el código tocado (`office.service.js`, los cuatro archivos de `src/game/`, `tests/backend/office.test.js`) y busqué patrones prohibidos de `codigo-biel` en `src/game/`, `src/server/modules/office/` y el test.

## Por qué

El propietario aprobó el resultado visual y ordenó cerrar y fusionar; el revisor debe emitir veredicto antes del merge sin modificar código. La comprobación decisiva era la que señaló el encargo: el commit de cierre borró 51 variantes de `public/assets/rooms/`, y había que verificar si `rooms-manifest.json` seguía apuntando a esos archivos.

Se aplicó `veredicto-log.md`: un criterio incumplido es bloqueante y no puede suavizarse como nota. La CI del head está `in_progress` (sin `conclusion`), pero el encargo indica expresamente no bloquear por eso y dejarlo como pendiente de verificar.

## Archivos

- creado: este log
- leído (spec y reglas): `workflow.md`, `convenciones.md`, `AGENTS.md`, referencias de `revision-codigo` (checklist y veredicto), `codigo-biel` (módulos/imports, bucles/funciones, prohibiciones), `seguridad-node-express` (secretos y errores) y `git-flow-plan` (ramas/commits y merge/CI)
- leído (logs): `logs_orquestador/005`–`010`, `logs_implementador/006`–`013` (en especial `010_rooms-manifest.md` y `013_cierre-ajuste.md`), `logs_comfy/002`–`006`, `logs_tester/002`, `logs_phaser/006`, `logs_revisor/001`–`002`
- leído (código y datos): `public/assets/office-manifest.json`, `public/assets/rooms-manifest.json`, `public/assets/rooms-final/seleccion.json`, `src/server/modules/office/office.service.js`, `src/game/entities/AgentSprite.js`, `src/game/scenes/OfficeScene.js`, `src/game/scenes/BootScene.js`, `src/game/utils/assets.js`, `tests/backend/office.test.js`
- enumerado en disco: `public/assets/sprites/agents/**` (24 PNG), `public/assets/rooms/**` (308 PNG), `public/assets/escenas/**` (9 PNG)
- buscado (sin coincidencias): patrones `=>`, `.forEach(`, `.find(`, `...`, `require(`, ternarios en `src/game/`, `src/server/modules/office/` y `tests/backend/office.test.js`; referencias a `rooms-manifest` / `rooms-final` en `src/`

## Resultado

**Veredicto: RECHAZADA.** Un bloqueante. No he fusionado ni escrito código, tests ni configuración.

Bloqueante:

1. `public/assets/rooms-manifest.json` (v1, creado en el commit `1ebd434`, líneas 8–68 para `ceo-office` y 143–196 para `department-1` / `departamento-analisis`) — `rooms-manifest.json`: el manifiesto declara **359 rutas** `/assets/rooms/...` pero en disco solo existen **308 PNG**; **51 rutas apuntan a archivos borrados** por el commit de cierre `209214d`. Esperado: el manifiesto describe «qué imágenes existen realmente» (`logs_implementador/010_rooms-manifest.md:11,15,30`). Observado: sigue listingo variantes eliminadas por el propietario. Desglose exacto de los 51 huérfanos:
   - `ceo/` (35): `detalle-v1..v4`, `luz-v2`, `mesa-v1,v3,v4,v5`, `ordenador-v1,v3,v4,v5`, `pared-v1,v2,v3,v5`, `puerta-v4`, `silla-v1..v4`, `suelo-v1..v8` y `suelo-v10`, `ventana-v1,v2,v4,v5`. En disco solo quedan 9: `detalle-v5`, `luz-v1`, `mesa-v2`, `ordenador-v2`, `pared-v4`, `puerta-v1`, `silla-v5`, `suelo-v9`, `ventana-v3`.
   - `departamento-analisis/` (16): `detalle-v1,v2,v3,v5`, `pared-v1..v4`, `puerta-v2..v5`, `suelo-v1..v4`. En disco quedan 29 PNG.
   - Las otras seis salas (`sala-reuniones`,`creativo`,`desarrollo`,`calidad`,`entregas`,`diseno-3d`) sí conservan sus 45 PNG y no aportan huérfanos. 35 + 16 = 51, cifra que coincide con los 51 borrados declarados en `logs_implementador/013` y `logs_orquestador/010`.
   - Criterio afectado: exactitud del catálogo de assets entregado; además afecta directamente a la siguiente tarea, porque el propio log `010` destina el manifiesto a que agente-phaser sepa qué imágenes cargar (51 darían 404 si se consume tal cual).

Comprobaciones favorables (sin bloqueantes):

- `public/assets/office-manifest.json` v2: las 24 rutas `/assets/sprites/agents/<slug>/<slug>-<dir>.png` existen en disco (6 agents × 4 direcciones) y coinciden con la carpeta pedida. `office.service.js:4-9` apunta a esas mismas rutas `-down.png` y `tests/backend/office.test.js:163` comprueba el prefijo `/assets/sprites/agents/` (coherente con las rutas nuevas; ya no exige `/heads/`).
- `AgentSprite.js` (imagen fija, chroma-key y escala a `characterHeight`, sin frames/animación), `OfficeScene.js` (precarga de 6 imágenes `down`, carga bajo demanda del resto, sin `buildAgentSheets`/`generateFrameNumbers`), `assets.js` (`getDirectionSpritePath`) y `BootScene.js` (solo comentario) cumplen el punto (a) del ajuste y mantienen la API hacia Vue (`createOfficeGame`, `agentSelected`) sin cambios.
- `public/assets/escenas/`: 9 PNG presentes (`oficina-completa` + 8 salas), coherentes con `logs_orquestador/009` y `logs_implementador/012`.
- `codigo-biel`: sin funciones flecha, `.find`, `forEach`, spread, `require(` ni ternarios en los archivos JS tocados; imports ESM con prefijo `node:` donde aplica; comentarios en español e identificadores en inglés; el comentario `shortcut:` de `AgentSprite.js:7` conserva el formato exigido.
- Seguridad: el endpoint `/api/office/state` sigue siendo de solo lectura, sin entradas del cliente ni secretos; no hay SQL nuevo. Sin cambios de interfaces públicas fuera del manifiesto v2 (justificado en `logs_phaser/006`).
- `tests/backend/office.test.js` mantiene sus dos tests `T003-` y el cambio es de una sola línea; no se debilitaron aserciones. Evidencia del tester: 43 tests backend y 4 E2E en verde, verificación visual `PASA` en `http://localhost:5173/office` (`logs_tester/002`).

Notas no bloqueantes (no exigen nueva revisión):

- CI: el único check-run del head `209214d` (`id 156638025066`, run `50760368409`) está `status: in_progress`, `conclusion: null`. **Queda pendiente verificar que termine en verde antes de fusionar**; no bloquea este veredicto por indicación del encargo.
- `public/assets/rooms-final/` y su `seleccion.json` (mockups rechazados por el propietario según `logs_orquestador/010`) siguen en el repo; además varios campos `base` de `seleccion.json` (p. ej. `/assets/rooms/ceo/ventana-v1.png`, `mesa-v1.png`, `silla-v1.png`, `ordenador-v1.png`) apuntan a variantes que nunca estuvieron en disco o que se borraron. Es material rechazado y no consumido por `src/`, por lo que no bloquea; se podría retirar en un plan posterior.
- `public/assets/sprites/heads/` conserva las 6 hojas antiguas; decisión pendiente documentada en `logs_orquestador/006`, no usada por el manifiesto v2.
- Artefactos de origen ya aceptados: sombra morada en `analisis-left`/`calidad-*`, motas en varias direcciones y `creativo-left` en 3/4 frontal (`logs_tester/002`, `logs_orquestador/006`); escenas no calcan la planta 1:1 (`logs_orquestador/009`).
- Las escenas y los assets de sala aún no se integran en `OfficeScene.js`; diferido explícitamente por el propietario (`logs_orquestador/010`).

## Problemas y pendientes

- Devolver al implementador el bloqueante: regenerar `public/assets/rooms-manifest.json` a partir del contenido actual de `public/assets/rooms/` (308 PNG tras los 51 borrados), de modo que no quede ninguna ruta a archivo inexistente; valorar subir la versión del manifiesto para reflejar el cambio. Sin tocar el código de `src/game/` ni las rutas de sprites ya verificadas.
- Tras la corrección, nueva revisión (intento 2) que compruebe otra vez manifiesto vs disco.
- Antes del merge: esperar a que la CI del head final esté en verde (`git-flow-plan/merge-ci.md`), sin fusionar con el check `in_progress` o en rojo.
- El revisor no ha modificado código, tests, configuración ni manifiestos; solo ha escrito este log. Tampoco ha hecho merge ni ningún comando git de escritura.
