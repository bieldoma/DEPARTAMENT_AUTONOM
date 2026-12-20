# Estados, transiciones y cierre

## 1. Estados del plan

| Estado | Significado | Quién lo cambia |
| --- | --- | --- |
| `pendiente de aprobación` | Bootstrap ha creado `plan.md` y specs; aún no hay ok del usuario | bootstrap / orquestador |
| `en curso` | Aprobado en el checkpoint; hay tareas ejecutándose o pendientes de cerrar | orquestador |
| `completado` | Revisión aprobada, CI en verde, documentación de cierre al día y merge en `main` | orquestador (tras el merge del revisor) |

- **Un solo plan `en curso` a la vez.** Si llega un encargo nuevo con otro plan abierto, se espera o se pregunta al usuario.
- El estado del plan se anota en la cabecera de `plan.md` (`- estado: ...`).

## 2. Estados de tarea

| Estado | Significado | Cuándo se pasa |
| --- | --- | --- |
| `pendiente` | Aún no asignada o no iniciada | Al crear el plan o tras reordenar |
| `en curso` | Asignada a un subagente o ejecutándose | Al enviar el encargo |
| `hecha` | Criterio de aceptación cumplido y revisión favorable si aplica | Al verificar log + criterio |
| `reabierta` | Estaba hecha o en curso y un fallo/revisión la devuelve a trabajo | Fallo de test, revisión no aprobada o defecto posterior |
| `bloqueada` | No avanza: el analista no encuentra solución o falta decisión/aprobación del usuario | Tras escalado sin salida o acción pendiente del usuario |

- El estado de cada tarea se refleja en la tabla de tareas de `plan.md` (columna `Estado`); si el plan no la trae, se añade al actualizarlo por primera vez.
- Solo el orquestador escribe estos cambios y lo justifica en su log.
- Transiciones admitidas: `pendiente → en curso`; `en curso → hecha | reabierta | bloqueada`; `hecha → reabierta`; `bloqueada → en curso` (cuando el usuario decide).
- Una tarea `hecha` no vuelve a `pendiente`: si hay que retomarla, es `reabierta`.

## 3. Reaperturas

1. Anota el motivo en el log del orquestador (qué falló, en qué tarea y test).
2. Asigna un nuevo encargo al implementador con la nota del fallo y pide nuevo log (intento siguiente).
3. Cuenta el intento fallido: con dos intentos fallidos se escala al analista (ver skill de delegación/escalado).
4. Si la reapertura cambia el alcance aprobado, detente y pregunta al usuario.

## 4. Lista de cierre del plan

El orquestador comprueba y anota en su log de cierre (`Intento: cierre`):

- [ ] Todas las tareas están `hecha` (ninguna `pendiente`, `en curso`, `reabierta` o `bloqueada`).
- [ ] Existe log del revisor con veredicto aprobado.
- [ ] Los módulos afectados en `docs/informacion_proyecto/modulos/` tienen su "Estado actual" al día.
- [ ] `docs/informacion_proyecto/memoria.md` refleja el estado tras el plan.
- [ ] La CI está en verde en la rama del plan.
- [ ] El revisor ha fusionado `plan/NNN-nombre` en `main` con push y la CI de `main` está verde.
- [ ] El estado de `plan.md` pasa a `completado` (y solo entonces).

## 5. Inmutabilidad

- Un plan `completado` no se edita: ni `plan.md`, ni specs, ni logs.
- Cualquier cambio posterior se documenta en un plan nuevo que enlaza al anterior en "Planes anteriores afectados".
- Los logs históricos no se corrigen ni se borran; si un log contenía un error, se aclara en el log nuevo.

## Errores típicos

- Marcar `completado` antes del merge o con la CI en rojo.
- Reabrir una tarea sin dejar log ni nota para el implementador.
- Cambiar estados desde el log de un subagente en vez de desde el orquestador.
- Editar `plan.md` de un plan cerrado para "corregir una errata" de alcance.
- Dejar una tarea `bloqueada` sin decir qué decisión debe tomar el usuario.

## Criterios de calidad

- Estados y logs cuentan la misma historia.
- Ninguna transición se salta pasos ni queda sin motivo escrito.
- El cierre cumple toda la lista antes de marcar `completado`.
