# 014 — Corrección de `rooms-manifest.json`

- Plan: 003-oficina-base (ajuste directo posterior, rama `ajuste/oficina-sprites`)
- Tarea: regenerar el catálogo de assets de salas tras los borrados del cierre
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-21
- Intento: 2

## Qué se hizo

Regeneré `public/assets/rooms-manifest.json` recorriendo únicamente los PNG que existen hoy en `public/assets/rooms/`. El bloqueante de la revisión (`logs_revisor/003`) era que el manifiesto seguía declarando 359 rutas después de que el commit de cierre `209214d` borrara 51 variantes. El nuevo manifiesto declara 308 rutas, todas existentes, con el mismo formato y el mismo mapping de id de juego a carpeta. Se mantuvo `"version": 1` porque el encargo lo pide explícitamente; el cambio es de contenido, no de esquema.

Recuento por sala:

| Id de juego | Carpeta | PNG |
| --- | --- | --- |
| ceo-office | ceo | 9 |
| meeting-room | sala-reuniones | 45 |
| department-1 | departamento-analisis | 29 |
| department-2 | departamento-creativo | 45 |
| department-3 | departamento-desarrollo | 45 |
| department-4 | departamento-calidad | 45 |
| department-5 | departamento-entregas | 45 |
| department-6 | departamento-diseno-3d | 45 |

Ningún elemento se quedó sin variantes: `ceo` conserva una variante por elemento (detalle-v5, luz-v1, mesa-v2, ordenador-v2, pared-v4, puerta-v1, silla-v5, suelo-v9 y ventana-v3) y `department-1` conserva las 29 restantes. No hay listas vacías que anotar.

## Por qué

El manifiesto existe para que agente-phaser sepa qué imágenes puede cargar; conservar rutas a archivos borrados produciría 404 y era el único bloqueante de la revisión. Regenerarlo desde el disco evita inventar rutas y deja el catálogo sincronizado con el estado final aprobado por el propietario.

## Archivos

- modificado: `public/assets/rooms-manifest.json`
- creado: este log
- leído: `docs/planes/003-oficina-base/logs/logs_revisor/003_revision-final-ajuste-oficina.md`

## Resultado

Antes: 359 rutas (51 apuntaban a archivos inexistentes). Después: 308 rutas. Verificación propia: cada ruta del manifiesto existe y es archivo, las variantes están ordenadas numéricamente, no hay duplicados y los 308 PNG del disco están todos declarados (sin huérfanos ni sobrantes). No se tocó `src/`, tests ni otros manifiestos; no se hizo merge.

## Problemas y pendientes

- El log del revisor `logs_revisor/003` queda sin commitear: el encargo limitaba el commit a este manifiesto y a este log.
- Como la rama de CI `plan/003-ajuste-oficina-sprites` ya está publicada y no se permite force push, se publica una nueva rama `plan/003-ajuste-oficina-sprites-r2` sobre el nuevo HEAD para disparar la CI.
- Queda pendiente la nueva revisión (intento 2) y, con CI verde, el merge a `main`.
