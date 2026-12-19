# Módulo agents

## Responsabilidad

Catálogo de la organización: departamentos, jefes y subagentes; su estado actual, especialidad e historial.

## Especificación

- Departamentos fijos: Análisis, Creativo, Desarrollo, Calidad, Entregas, Diseño 3D. Extensible a nuevos.
- Cada agente: nombre, departamento, tipo (CEO, jefe, subagente), especialidad, responsabilidades, estado actual, proyecto y tarea en curso.
- El número de agentes activos es dinámico.
- Historial de trabajo, resultados y comunicaciones consultable al seleccionar un agente.

## Flujo

1. Al asignarse una tarea se registra o activa el agente.
2. `orchestration` cambia su estado según la actividad real.
3. La interfaz y la oficina leen el estado.

## Permisos

- Escritura: solo el backend (`orchestration`).
- Lectura: interfaz de gestión y oficina.

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.
