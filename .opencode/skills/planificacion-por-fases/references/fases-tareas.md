# Fases y descomposición en tareas

## Fases del flujo

| Fase | Responsable | Entrada | Salida |
| --- | --- | --- | --- |
| Refinado (opcional) | refinador | Idea del propietario | Encargo en conversación (no crea archivos) |
| Bootstrap | bootstrap | Encargo o entrevista | Documentación, `plan.md`, specs y carpetas de logs |
| Checkpoint | propietario | `plan.md` y specs | Aprobación explícita ("ok") |
| Ejecución | orquestador | Plan aprobado | Encargo tarea a tarea y verificación |
| Escalado | analista | Dos intentos fallidos | Propuesta de causa y solución |
| Cierre | orquestador + revisor | Revisión aprobada y CI verde | Módulos, memoria y plan actualizados; merge a `main` |

## Cómo trocear el alcance

1. **Agrupa por resultado observable**, no por capa ni por archivo: cada tarea debe dejar algo que se pueda comprobar.
2. **Tamaño de una tarea:** que un implementador pueda resolverla en una sesión con una spec de 60–150 líneas. Si la spec no cabe, divide.
3. **Separa por tipo de subagente:** implementador (código), tester (tests), revisor (veredicto). En este proyecto los tests pueden ir dentro de la tarea del implementador o en tarea de tester, según lo que decida el plan; no lo mezcles con tareas de revisión.
4. **Primer plano, dependencias primero:** lo que crea estructura, esquema o contratos que otros necesitan va antes.
5. **Tarea de revisión al final del plan:** el revisor comprueba el conjunto contra el plan y las convenciones; no modifica código.
6. **Nombra tareas en español**, con verbo y objeto concretos ("Listado de proyectos por estado", no "Backend").

## Esqueleto de `plan.md`

Ruta: `docs/planes/NNN-nombre/plan.md` (NNN secuencial de plan; nombre en minúsculas con guiones).

```markdown
# Plan NNN — Título corto

- estado: pendiente de aprobación
- sprint: N

## Alcance
- ...

## Planes anteriores afectados
- [NNN-nombre](...)

## Archivos
Crear:
- `ruta/...`
Modificar:
- `ruta/...`

## Tests
| Archivo | Verifica | Tipo |
| --- | --- | --- |
| `tests/...` | T001: ... | backend / cliente |

## Tareas
| Id | Tarea | Subagente | Spec | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| T001 | ... | implementador | [001](specs/001_nombre.md) | ... |
| T002 | Revisión del plan | revisor | [002](specs/002_revision.md) | Veredicto y módulos al día |

## Reintentos
Límite: 2 intentos fallidos por tarea antes de escalar al analista.
```

## Convenciones

- Un archivo por tarea en `specs/`: número de tres dígitos igual al número de tarea, nombre en minúsculas y con guiones (`001_nombre.md`).
- El estado de las tareas vive en `plan.md`; el estado del plan en la cabecera (`estado:`).
- Cada fila de la tabla de tareas debe tener criterio de aceptación corto y comprobable; el detalle ampliado va en la spec.

## Errores típicos

- Tareas "cajón de sastre" que abarcan tres módulos distintos.
- Una spec que cubre dos tareas o una tarea sin spec.
- Numerar tareas/specs con huecos o reutilizando IDs de un plan anterior.
- Plan que supera las 150 líneas sin dividirse.
- Dejar la fase de checkpoint sin pedir la aprobación del usuario.

## Criterios de calidad

- El alcance se cubre íntegro con las tareas y ninguna tarea sale del alcance.
- La tabla de tareas enlaza a specs existentes y con número correlativo.
- Cada tarea tiene un único responsable y un criterio verificable.
- Las carpetas de logs del plan existen con `.gitkeep`.
