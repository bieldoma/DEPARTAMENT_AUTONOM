# 011 — Estilos finales de salas y mockup de oficina

- Plan: 003-oficina-base (ajuste directo posterior al cierre)
- Tarea: estilos finales por sala, selección de variantes y mockup de oficina
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 1

## Qué se hizo

Generé ocho mockups de sala amueblada y un mockup de la oficina completa con un script temporal guardado en `scripts/generate_room_styles.py` (Python 3 + Pillow + NumPy, ya instalados; sin añadir dependencias a `package.json`). La composición usa los PNG reales de `public/assets/rooms/`: suelo a encuadre completo, pared en la franja superior y objetos aislados con chroma-key del magenta (tolerancia 36 por canal, igual que `AgentSprite.js`), recorte a caja opaca y escalado. En las seis salas con jefe se añadió el sprite `down` del agente desde `public/assets/sprites/agents/`.

Variantes elegidas (se prefirió v1; donde v1 no estaba en disco se tomó la más baja disponible):

| Sala | suelo | pared | puerta | detalle | compartidos |
| --- | --- | --- | --- | --- | --- |
| ceo | v9 | v4 | v1 | v5 | CEO v1/v2/v2/v5/v3 sin tinte |
| sala-reuniones | v1 | v1 | v1 | v1 | propios sin tinte |
| analisis | v5 | v5 | v1 | v4 | base CEO con tinte azul (91,143,249) |
| creativo | v1 | v1 | v1 | v1 | base CEO con tinte violeta (179,127,235) |
| desarrollo | v1 | v1 | v1 | v1 | base CEO con tinte verde (82,196,26) |
| calidad | v1 | v1 | v1 | v1 | base CEO con tinte ámbar (250,173,20) |
| entregas | v1 | v1 | v1 | v1 | base CEO con tinte cian (19,194,194) |
| diseno-3d | v1 | v1 | v1 | v1 | base CEO con tinte rosa (255,133,192) |

El toque es un tinte del 10% sobre la misma PNG del CEO, sin deformar la base. `seleccion.json` guarda variante, ruta, base y toque por sala.

## Por qué

El usuario quiere ver materializado el aspecto final antes de integrarlo en Phaser y revisarlo sala por sala; la primera pasada usa una sola variante por elemento y mantiene los compartidos «como los del CEO». La sala de reuniones no lleva jefe; el CEO no tiene sprite propio, por lo que solo aparece su puesto.

## Archivos

- creado: `public/assets/rooms-final/ceo-estilo.png` (1024×640, 570.095 bytes)
- creado: `public/assets/rooms-final/sala-reuniones-estilo.png` (1024×640, 772.243 bytes)
- creado: `public/assets/rooms-final/departamento-analisis-estilo.png` (1024×640, 696.250 bytes)
- creado: `public/assets/rooms-final/departamento-creativo-estilo.png` (1024×640, 533.662 bytes)
- creado: `public/assets/rooms-final/departamento-desarrollo-estilo.png` (1024×640, 635.656 bytes)
- creado: `public/assets/rooms-final/departamento-calidad-estilo.png` (1024×640, 385.071 bytes)
- creado: `public/assets/rooms-final/departamento-entregas-estilo.png` (1024×640, 667.622 bytes)
- creado: `public/assets/rooms-final/departamento-diseno-3d-estilo.png` (1024×640, 601.284 bytes)
- creado: `public/assets/rooms-final/oficina-final.png` (1920×1280, 2.076.249 bytes; 8 zonas del layout 960×640 escalado ×2, con mesa y sillas de reuniones)
- creado: `public/assets/rooms-final/seleccion.json` (15.000 bytes aproximadamente)
- creado: `scripts/generate_room_styles.py` (generador, fuera de `src/` y `tests/`)
- creado: este log
- incluidos por instrucción: logs `logs_comfy/003`, `004`, `005`, `logs_orquestador/007`, `008` (los cuatro primeros ya estaban commiteados; solo 008 estaba pendiente)

## Resultado

Generados los 10 ficheros previstos. No se tocó `src/game/`, tests ni backend; no se integró en Phaser y no se hizo merge. No se ejecutaron tests ni build.

## Problemas y pendientes

- En el working tree había borrados de variantes de `public/assets/rooms/` hechos por otro agente: faltan las v1 de suelo/pared de ceo y varias de analisis. No se añadieron ni restauraron; por eso la base compartida del CEO usa mesa-v2, ordenador-v2, silla-v5 y ventana-v3.
- El chroma-key puede dejar un halo de 1 px en contornos; si se ve, subir la tolerancia a ~48 (como advierte `AgentSprite.js`).
- Los agentes aparecen de frente (`down`) y a tamaño fijo en el mockup; no es la composición final de Phaser.
- Falta revisión sala por sala del usuario e integración posterior por agente-phaser.
