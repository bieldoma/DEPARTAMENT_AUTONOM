# Matriz de trazabilidad

## 1. Qué es

Una tabla que enlaza cada requisito aprobado con la(s) tarea(s) del plan que lo implementan y los tests o comprobaciones que lo verifican. Sirve para dos cosas: que ningún requisito aprobado se quede sin hacer y que ninguna tarea o test exista sin motivo.

Se guarda junto al resto de la documentación del encargo/plan (por ejemplo como sección del documento de requisitos o anexo del plan). No hace falta crear un archivo nuevo si el encargo ya tiene un documento donde encaja.

## 2. Plantilla

```markdown
| Requisito | Prioridad | Tarea(s) | Test(s) / Verificación | Estado |
| --- | --- | --- | --- | --- |
| RF-001 Lanzar encargo | Must | T001, T002 | `T001-encargo-valido`, `INT-006` | Pendiente |
| RF-002 Ver pendientes de aprobación | Must | T003 | `T003-listado-aprobaciones` | Pendiente |
| RNF-001 Respuesta < 500 ms | Should | T004 | `T004-projects-latency` | Pendiente |
| RF-009 Informe exportable | Could | — | — | Won't |
```

Convenciones:

- **Tareas:** IDs del plan (`T001`…), separados por comas si son varios.
- **Tests:** nombre con prefijo de tarea (`T001-…`) o de integración (`INT-NNN-…`). Si la verificación es manual, escribe cómo se comprueba (p. ej. "inspección de la pantalla de configuración").
- **Estado:** Pendiente / En curso / Verificado / No cubierto / Won't.
- Los requisitos `Won't` pueden quedar fuera de la matriz o aparecer sin tarea ni test; no se marcan como hueco.

## 3. Cómo construirla

1. **Parte de los requisitos:** una fila por RF y RNF aprobado, en orden de ID.
2. **Asigna tareas:** recorre la tabla de tareas del plan y anota qué requisito cubre cada tarea. Una tarea puede cubrir varios requisitos.
3. **Asigna tests o verificación:** cada requisito Must/Should debe tener al menos un test (de backend o de interfaz) o una verificación manual concreta justificada.
4. **Revisa huecos:**
   - Requisito Must o Should sin tarea → falta trabajo o sobra requisito; decide y avisa.
   - Requisito Must o Should sin test ni verificación → falta prueba.
   - Tarea sin requisito → tarea huérfana: justifícala como tarea técnica necesaria (p. ej. migración) o elimínala del plan.
   - Test que no verifica ningún requisito ni tarea → test huérfano.
5. **Marca el estado** inicial de todas las filas como Pendiente.

## 4. Mantenerla al día

- Cuando una tarea se completa y su prueba pasa de forma verificable (local o CI), el estado de los requisitos que cubre pasa a Verificado en la siguiente actualización.
- Si se reabre una tarea, sus requisitos vuelven a En curso/Pendiente.
- Si se cambia el alcance con el ok del propietario, se actualizan requisitos y matriz a la vez; si el plan está `completado`, la actualización va en un plan nuevo.
- La matriz no se "adorna": si al final un requisito Must aparece No cubierto, el plan no puede cerrarse.

## 5. Revisión de cierre

Antes de dar el plan por cerrado, el orquestador recorre la matriz y confirma:

- [ ] Todos los Must y Should tienen estado Verificado.
- [ ] No hay filas sin tarea o sin test/verificación (salvo Won't).
- [ ] No hay tareas del plan sin requisito o justificación técnica.
- [ ] Los tests citados existen realmente en el repositorio con ese prefijo.

## Errores típicos

- Construir la matriz copiando los tests existentes en lugar de partir de los requisitos.
- Dejar los Could como "Pendiente" en el cierre sin decidir si entran o pasan a Won't.
- Citar tests que se planean pero nunca se escriben.
- Actualizar la matriz a mano al final sin correlacionarla con `plan.md`.
- Marcar Verificado porque "el implementador dijo que funcionaba" y no porque el test pase.

## Criterios de calidad

- Una fila por requisito aprobado, con ID y prioridad correctos.
- Toda tarea del plan tiene al menos un requisito asociado o una justificación escrita.
- Todo requisito Must/Should tiene test o verificación concreta.
- El estado Verificado se corresponde con una prueba en verde.
