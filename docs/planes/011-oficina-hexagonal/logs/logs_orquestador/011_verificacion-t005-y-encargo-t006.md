# 011 — Verificación de T005 y encargo de T006

- Plan: 011-oficina-hexagonal
- Tarea: T005
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-22
- Intento: 1 de 2

## Qué se hizo

- Leído el resultado de T005 del agente-phaser y guardado su log en `docs/planes/011-oficina-hexagonal/logs/logs_agente-phaser/001_phaser-mapa-hexagonal.md`.
- Verificado el criterio de T005: 8 salas isométricas en hexágono con la reunión en el centro y el despacho del CEO arriba, puestos y sillas por sala, CEO delante de su mesa sin silla, etiquetas de sala en catalán, `Scale.RESIZE` y cámara con `zoom = min(width/1280, height/960)` y `centerOn(640, 480)` con limpieza en `shutdown`.
- Aceptado el ajuste de `ceo-office` a `y: 190` (+40 px, dentro del margen de ±40 de la spec) para que la imagen de 380 px no se recorte.
- Marcada T005 como `hecha` y T006 como `en curso` en `plan.md`.
- Redactado el encargo de T006 para agente-phaser según `specs/006_phaser-poses-etiquetas.md`.

## Por qué

- T005 cumple el contrato de layout y de cámara de la spec y no modifica fuera de `src/game`.
- La verificación visual y los tests de regresión quedan para T007 (tester), que ajustará `office.spec.js` y `office-anim.spec.js` al mapa nuevo.
- T006 solo depende de T005, ya cubierta (texturas `ceo-*`, animaciones `ceo-mover-*` y layout del mapa).

## Archivos

- creado: docs/planes/011-oficina-hexagonal/logs/logs_agente-phaser/001_phaser-mapa-hexagonal.md
- modificado: docs/planes/011-oficina-hexagonal/plan.md
- leído: docs/planes/011-oficina-hexagonal/specs/005_phaser-mapa-hexagonal.md
- leído: docs/planes/011-oficina-hexagonal/specs/006_phaser-poses-etiquetas.md

## Resultado

Criterio de aceptación: cumplido — T005 entrega el mapa hexagonal isométrico con las 8 salas, mobiliario, CEO sin silla y cámara a pantalla completa; el agente no pudo ejecutar build ni navegador por carecer de shell, y la comprobación visual/E2E se difiere a T007.

## Problemas y pendientes

- Posible solape visual entre la punta inferior de `ceo-office` y la superior de `meeting-room`; revisar en captura durante T007.
- Tests e2e existentes (`office.spec.js`, `office-anim.spec.js`, `mvp.spec.js`) asumen el mapa anterior y deberán ajustarse en T007.
- La escena aún no dibuja `manifest.ceo.{up,left,right}` ni usa las animaciones del CEO al moverse; corresponde a T006 (delegado a continuación).
