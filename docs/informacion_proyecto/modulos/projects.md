# Módulo projects

## Responsabilidad

Encargos y proyectos con su plan de trabajo y su progreso.

## Especificación

- Proyecto: nombre, descripción, cliente, objetivos, requisitos, departamento responsable, agentes participantes, plan de trabajo, tareas y subtareas, dependencias, prioridades, estados, progreso, reuniones relacionadas, decisiones, documentos, archivos, resultados, entregables e historial.
- Vista general y vista de detalle.
- El progreso se deriva del estado de las tareas.
- El propietario ve el estado y el avance de cada departamento dentro del proyecto.

## Flujo

1. El propietario hace un encargo al CEO.
2. El CEO crea el proyecto y el plan.
3. Los jefes crean tareas y subtareas.
4. Cada cambio de tarea actualiza el progreso y emite evento por `realtime`.

## Permisos

- Escritura: backend (CEO y jefes a través de `orchestration`).
- Lectura: interfaz de gestión.

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.
