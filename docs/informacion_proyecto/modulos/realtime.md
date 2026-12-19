# Módulo realtime

## Responsabilidad

Canal WebSocket único para sincronizar en tiempo real la interfaz de gestión y la oficina con los cambios del backend.

## Especificación

- El backend emite eventos de agentes, tareas, proyectos, reuniones, mensajes y autorizaciones.
- Al conectar, el cliente recibe el estado actual.
- Las órdenes de negocio van por la API REST; por el WebSocket solo viajan eventos del servidor.
- La oficina (Phaser) se actualiza solo con estos eventos: los estados visuales son consecuencia de actividad real.

## Flujo

1. Cambio en el backend.
2. Se guarda en PostgreSQL.
3. Se emite el evento por WebSocket.
4. Interfaz y oficina actualizan su estado.

## Permisos

- El backend emite; la interfaz y la oficina solo escuchan.

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.
