# Escalado y bloqueos

## 1. Regla de los dos intentos

1. Si un encargo no cumple su criterio de aceptación, se anota el fallo en el log del orquestador/CEO y la tarea pasa a `reabierta`.
2. Se reasigna al mismo rol con una **nota de fallo** (o con la nota del analista si ya la había) y nuevo log numerado (`Intento: 2 de 2`).
3. **Dos intentos fallidos activan al analista** de forma automática. No hay tercer intento a ciegas.

## 2. Cuando interviene el analista

- Lee los logs de ambos intentos y la spec; diagnostica la causa y propone una solución concreta con archivos, riesgo y si la spec debería cambiar.
- El analista **no escribe código** ni modifica la spec; su propuesta se entrega como nota en el siguiente encargo al implementador.
- Si el analista encuentra solución: la tarea vuelve a `en curso` con el encargo que incluye su nota.
- Si el analista no encuentra solución: la tarea queda `bloqueada` y decide el usuario.
- Si el analista concluye que la spec es incorrecta o imposible, **se comunica al usuario**; no se resuelve en silencio ni se reescribe la spec por iniciativa propia.

## 3. Bloqueos que decide el usuario

Escala al usuario cuando:

- El analista no encuentra salida.
- Hace falta una aprobación sensible (gastos/pagos, credenciales, publicación externa, despliegues importantes, eliminaciones irreversibles, información o sistemas de clientes).
- Un cambio de alcance parece necesario.
- Faltan datos o hay una contradicción en la spec que nadie puede resolver.

Cómo escalar:

```markdown
## Bloqueo T003
- Qué está bloqueado y desde cuándo.
- Intentos realizados y resultado de cada uno (enlaces a logs).
- Diagnóstico del analista, si lo hay.
- Opciones concretas (A / B / C) con consecuencia de cada una.
- Decisión que se pide al propietario.
```

Reglas:

- Registra el motivo en el log del orquestador/CEO y deja la tarea en `bloqueada`.
- No sigas con trabajo que dependa de la decisión; puedes avanzar tareas independientes.
- Si el usuario decide, anota la decisión, cambia el estado a `en curso` y continúa; si implica cambio de alcance, se actualiza la documentación del plan solo con su ok.

## 4. Tabla de decisión rápida

| Situación | Acción | No hacer |
| --- | --- | --- |
| Primer fallo de criterio | Reabrir, nota de fallo, mismo rol (intento 2) | Escalar aún al analista |
| Segundo fallo | Escalar al analista con ambos logs y la spec | Tercer intento |
| Analista con solución | Nuevo encargo al implementador con su nota | Aplicar la solución uno mismo |
| Analista sin solución | `bloqueada` + opciones al usuario | Elegir por el usuario |
| Spec incorrecta o imposible | Comunicar al usuario | Editar la spec sin permiso |
| Acción sujeta a aprobación | Registrarla pendiente y esperar | Ejecutarla o simular la aprobación |
| Petición de cambio de alcance | Parar, registrar motivo y preguntar | Ampliar el alcance |

## Errores típicos

- Reintentar con el mismo encargo y sin nota para "ver si esta vez sale".
- Pedir al analista que implemente la solución.
- Aceptar una propuesta del analista que cambia la spec sin consultar al usuario.
- Marcar `bloqueada` y dejarla ahí sin escalar ni pedir decisión.
- Rodear una aprobación pendiente con una alternativa más pequeña.
- Ocultar al usuario que un requisito es inviable.

## Criterios de calidad

- Todo tercer intento está precedido por un log de analista.
- Todo bloqueo llega al usuario con evidencia, opciones y decisión pedida explícita.
- Las decisiones del usuario se registran y se aplican sin reinterpretaciones.
- Ninguna spec o alcance aprobado cambia sin constancia del ok del usuario.
