# 005 — Ajuste directo: sprites por dirección y assets de mobiliario

- Plan: 003-oficina-base (ajuste posterior al cierre, sin plan nuevo)
- Tarea: ajuste directo (decisión del usuario)
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-20 / 2026-12-21
- Intento: 1

## Qué se hizo
- El usuario reportó «gif raro» en la oficina (spritesheets 4×4 con 4 frames casi idénticos y barras blancas) y pidió una imagen fija por agente y posición, en carpeta por agente.
- Preguntado con `question`, el usuario eligió: 4 direcciones (down/left/right/up), carpeta `public/assets/sprites/agents/<agent>/<agent>-<dir>.png`, sin animación idle (imagen fija), y sin plan.md nuevo («No cal pla, fes-ho directe»); logs dentro de docs/planes/003-oficina-base/logs/.
- Segundo mensaje del usuario: generar además assets de mobiliario, suelos, fondos y decoración por sala, con variantes/opciones.
- Delegaciones:
  - implementador (ses_d6abbfddfffedB5K0rCYme3mmD): rama `ajuste/oficina-sprites`, manifiesto v2 + rutas backend (commit 1075a2a) y, en parte 2, copia/renombrado de los 24 PNG de agente-comfy a `public/assets/sprites/agents/<slug>/<slug>-<dir>.png`, borrado de `public/assets/sprites/heads/` y commit/push (log 007).
  - agente-phaser (ses_d6aa20bb6ffeICL942Ym8vlBqZ): migración de Phaser a imagen fija por dirección desde el manifiesto v2 (commit 91f7211); log en logs_phaser/006_imagen-por-direccion.md.
  - agente-comfy (ses_d6ac4c7c1ffePenHMEMMXJTtbL): 24 PNG por dirección en `C:\Users\bield\Documents\comfy\ComfyUI\output\plan-011\` (log guardado por el orquestador en logs_comfy/002_sprites-por-direccion.md).
  - agente-comfy (ses_d6a577d27ffe5M8mS34HMxXRZk): en marcha, assets de suelos, fondos de sala, mesas, ordenadores, sillas, decoración y archivadores con 2 variantes donde aplica, salida en `...\output\plan-011\assets\` (log pendiente en logs_comfy/003_assets-mobiliario-salas.md).
- Guardado el log de agente-comfy 002 (el rol no tiene herramienta de escritura).

## Por qué
Corregir el efecto visual defectuoso de la oficina sin abrir plan nuevo (decisión del usuario) y ampliar el catálogo visual con opciones para que el usuario elija variantes.

## Archivos
- Creado: docs/planes/003-oficina-base/logs/logs_comfy/002_sprites-por-direccion.md, docs/planes/003-oficina-base/logs/logs_orquestador/005_ajuste-sprites-y-assets.md

## Resultado
Pendiente de recibir la parte 2 del implementador (copia de los 24 PNG) y los assets de mobiliario de agente-comfy.

## Problemas y pendientes
- `tests/backend/office.test.js:163` comprueba la ruta antigua `/assets/sprites/heads/`; el tester debe actualizarla a `/assets/sprites/agents/` y ejecutar backend + E2E + verificación visual en http://localhost:5173/office.
- Chroma-key magenta con viñeta/sombra ovalada: puede requerir ajustar tolerancia o recortar la sombra en AgentSprite.js.
- `creativo-left` quedó en 3/4 frontal (perfil izquierdo débil).
- Falta decidir ruta en `public/assets/` para los assets de mobiliario, su integración en OfficeScene y el merge final a main de `ajuste/oficina-sprites` (revisor sin shell; implementador con autorización del usuario para el merge).
