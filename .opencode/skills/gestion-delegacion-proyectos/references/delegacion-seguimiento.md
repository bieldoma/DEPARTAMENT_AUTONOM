# Delegación y seguimiento

## 1. Anatomía de un encargo

Todo encargo que el CEO envía a un jefe de departamento (o el orquestador a un subagente) se redacta con estos campos:

```markdown
## Encargo T003
- Id: T003
- Departamento / rol: Desarrollo → implementador
- Objetivo: ...
- Spec: docs/planes/NNN-nombre/specs/003_nombre.md
- Criterio de aceptación: (copiado de la spec/plan, sin retoques)
- Nota previa: (propuesta del analista o fallo del intento anterior; omitir si no hay)
- Límites: qué no debe hacer (p. ej. no escribir tests, no tocar BD)
- Entrega: código en la rama del plan + log en logs_implementador
```

Reglas del encargo:

- El `id` es el mismo de la tarea en el plan (`T001`, `T002`…).
- La spec es la fuente de verdad; el encargo no añade requisitos nuevos.
- El criterio de aceptación se copia literal; si se cambia, deja de ser el aprobado.
- La nota previa es obligatoria cuando hay un intento fallido o diagnóstico del analista; el delegado no necesita leer logs ajenos para entender el punto de partida.

## 2. Elegir departamento y responsable

| Tipo de trabajo | Departamento | Subagente en el flujo |
| --- | --- | --- |
| Investigación de mercado, requisitos, análisis funcional/técnico | Análisis | analista (solo diagnóstico) |
| Ideación, dirección creativa, identidad, propuestas visuales, brandbook | Creativo | agente-comfy / diseño |
| Backend, frontend, BD, integraciones, bugs | Desarrollo | implementador |
| Pruebas, revisión de código, validación funcional y visual, verificación de entregables | Calidad | tester / revisor |
| Documentación, presentaciones, organización y entrega | Entregas | — |
| Modelado, escenas y objetos, experiencias 3D (Blender, Three.js) | Diseño 3D | agente-phaser solo en `src/game`; agente-comfy para imágenes |

- Si una tarea cruza departamentos, se trocea en tareas con un responsable cada una.
- Si el responsable no tiene permiso para la herramienta necesaria, no se le asigna: se busca el rol que sí lo tiene o se escala.

## 3. Seguimiento del progreso

1. **Al asignar:** registra id, responsable, fecha y estado (`en curso`).
2. **Durante la ejecución:** consulta estado del agente/proyecto y progreso; si un encargo lleva tiempo sin avance, pide un mensaje de estado breves; no asumas que sigue trabajando.
3. **Al recibir la entrega:** comprueba en este orden: (a) existe log del rol; (b) el log dice criterio cumplido y cómo; (c) si hay tests o CI aplicable, está en verde; (d) la revisión, si la tarea la requiere, es favorable.
4. **Cierra o devuelve:** si todo cuadra, pasas la tarea a `hecha`; si no, la pasas a `reabierta` con una nota concreta de fallo y cuentas el intento.
5. **Registra en el log del orquestador/CEO:** asignación, verificación y resultado.

Tabla mínima de seguimiento:

| Id | Responsable | Estado | Tentativas | Última evidencia | Siguiente paso |
| --- | --- | --- | --- | --- | --- |
| T001 | implementador | en curso | 1/2 | — | Esperar log |
| T002 | tester | hecha | 1/2 | log tester 002, INT-005 en verde | Revisión |

## 4. Qué no hacer en el seguimiento

- Reasignar en silencio a otro departamento porque el primero tarda.
- Cambiar el criterio para dar la tarea por buena.
- Hacer tú la parte que falta.
- Lanzar tú tres tareas a la vez sobre el mismo archivo.
- Marcar `hecha` una tarea con la evidencia aún "en curso".

## Errores típicos

- Encargos sin nota previa tras un fallo, obligando al implementador a adivinar.
- Copiar la spec entera en el encargo y desactualizarla respecto al archivo.
- Perder la tabla de seguimiento y no saber qué tentativa va.
- Tratar una tarea sujeta a aprobación del propietario como si fuera una tarea normal.

## Criterios de calidad

- Todo encargo es autocontenido y trazable a su tarea y spec.
- Cada cambio de estado tiene una evidencia registrada en el log.
- El responsable elegido es el único que tiene permiso para ese tipo de trabajo.
- La nota previa acompaña a todo encargo posterior a un intento fallido.
