# Módulo frontend

## Responsabilidad

Interfaz de gestión independiente de Phaser (Vue 3 + Pinia): dashboard, chat CEO, proyectos, clientes, departamentos, agentes, tareas y planificación, reuniones, historial y actividad, notificaciones, documentación y entregables, configuración y autorizaciones.

## Especificación

- Se alterna entre la oficina virtual y las vistas de gestión.
- Muestra el estado y el progreso de cada departamento mientras se detalla un encargo.
- El propietario puede pedir cambios por prompt en el chat del CEO.
- Solo habla con la API REST y el WebSocket; nunca ejecuta agentes ni toca PostgreSQL.
- No importa Phaser.
- Errores visibles en catalán.

## Flujo

1. Carga el estado inicial por la API.
2. Escucha eventos por WebSocket.
3. Envía acciones a la API.

## Permisos

- Solo lectura y envío de órdenes al backend.

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.
