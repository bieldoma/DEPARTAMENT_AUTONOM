# Módulo orchestration

## Responsabilidad

Puente entre el backend y OpenCode: lanzar agentes, recibir sus eventos y guardar la trazabilidad (quién encargó, quién ejecutó, resultado y quién validó).

## Especificación

- Los agentes son los archivos de `.opencode/agents/`; no se crean agentes en tiempo de ejecución. Los subagentes de un departamento son ejecuciones con un perfil existente y el contexto del proyecto.
- Jerarquía: CEO → jefe de departamento (6) → subagentes.
- Cada ejecución guarda: encargado por, ejecutado por, validado por, proyecto, tarea, estado, mensajes y resultado.
- Traduce la actividad real del agente a los estados de la oficina: disponible, trabajando, investigando, programando, diseñando, revisando, en reunión, esperando instrucciones, bloqueado, finalizado, error.
- Un cambio pedido por el propietario (prompt al CEO) se registra como revisión del encargo y se asigna al departamento afectado.
- El mecanismo de lanzamiento (SDK o CLI de OpenCode) se decide en la spec del sprint 1.

## Flujo

1. El CEO recibe el encargo.
2. Crea el plan y asigna a los jefes.
3. El jefe lanza subagentes.
4. Cada cambio de estado se guarda y se emite por `realtime`.
5. El jefe valida; el CEO presenta el resultado.

## Permisos

- Solo el backend lanza agentes. La interfaz no ejecuta agentes.
- Las acciones sensibles pasan por `approvals` antes de ejecutarse.

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.
