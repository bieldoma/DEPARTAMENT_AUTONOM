# Módulo office

## Responsabilidad

Oficina virtual 2D pixel-art con Phaser 3, en `src/game/`.

## Especificación

- Escenario: despacho del CEO, espacios por departamento, puestos, mesas y ordenadores, salas de reunión, mobiliario, decoración y personajes.
- Los jefes de los 6 departamentos tienen representación permanente; los subagentes aparecen al ser asignados.
- Posición, estado y comportamiento salen de eventos reales del backend; sin animaciones aleatorias.
- Al seleccionar un agente se muestra su ficha (identidad, departamento, especialidad, estado, proyecto, tarea, progreso, último mensaje, historial, resultados y comunicaciones).
- Estados: disponible, trabajando, investigando, programando, diseñando, revisando, en reunión, esperando instrucciones, bloqueado, finalizado, error.
- Animaciones documentadas: reposo, mover, correr, hablar, typing, saludar, celebrar, dormir e interacción. En la primera versión construida solo se implementa el reposo de los 6 jefes; el resto queda para versiones posteriores.
- No se monta en el sprint 1.

## Flujo

1. Recibe el estado inicial del backend.
2. Escucha eventos de `realtime`.
3. Mueve y cambia el estado de los personajes.

## Permisos

- Solo `agente-phaser` edita `src/game/`.
- La oficina no ejecuta agentes ni controla procesos.

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.
