# Módulo approvals

## Responsabilidad

Control de las acciones sensibles que requieren autorización del propietario.

## Especificación

- Tipos: gastos o pagos, uso de credenciales sensibles, publicaciones externas, despliegues importantes, eliminaciones irreversibles y acciones que comprometan información o sistemas de clientes.
- Cada solicitud guarda: agente que la pide, acción, motivo, contexto y estado (pendiente, aprobada, rechazada).
- El agente queda en estado "esperando instrucciones" hasta la respuesta.
- Modelado e implementado desde el sprint 1; la interfaz para aprobar o rechazar llega más tarde.

## Flujo

1. El agente pide la acción.
2. El backend crea la solicitud y notifica al propietario.
3. El propietario aprueba o rechaza.
4. El agente continúa o se detiene.

## Permisos

- Decisión: solo el propietario.
- Creación: agentes a través de `orchestration`.

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.
