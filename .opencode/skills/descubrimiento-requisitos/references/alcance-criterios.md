# Alcance y criterios de aceptación

## 1. Delimitar el alcance

1. **Alcance:** lista de capacidades que deben existir en el primer entregable. Cada línea empieza por un verbo de resultado ("lanzar un encargo", "ver el estado...", "aprobar una acción pendiente").
2. **Fuera de alcance:** lo que explícitamente no se construye en esta iteración, aunque suene relacionado. Sirve para proteger las specs de ampliaciones.
3. **Más adelante:** ideas válidas que no están comprometidas para ahora; no entran en criterios de aceptación.
4. Si algo no está en el alcance ni en "fuera de alcance", pregunta antes de cerrar.

Convención para el encargo:

```markdown
## Alcance
- Entregar un encargo por prompt del propietario.
- Mostrar el progreso por departamento.

## Fuera de alcance
- Publicar automáticamente en sitios externos.
- Facturación a clientes.
```

## 2. Convertir alcance en criterios de aceptación

Un criterio es válido si responde a **quién/qué**, **acción observable** y **condición**. Plantilla recomendada:

```text
Dado <contexto>, cuando <acción>, entonces <resultado observable>.
```

También vale una frase verificable sin ambigüedad:

```text
El propietario ve el estado de cada departamento actualizado tras crear un encargo.
```

Para cada criterio indica cómo se verificará:

| Requisito | Criterio de aceptación | Verificación |
| --- | --- | --- |
| Lanzar un encargo | Con un encargo enviado, el sistema crea el proyecto y muestra su estado inicial | Test `INT-…` o comprobación manual desde la interfaz |
| Textos de error | Un error visible de la interfaz se muestra en catalán | Inspección de la pantalla |

## 3. Señales de un buen criterio

- **Observable por fuera:** otra persona puede comprobar lo mismo sin leer código.
- **Atómico:** un solo criterio no mezcla dos comportamientos independientes.
- **Sin adjetivos subjetivos:** "rápido", "bonito", "adecuado" no son criterios; si hay umbral, se escribe ("responde en menos de 2 s en local").
- **Sin soluciones técnicas:** el criterio describe el resultado; que use una tabla, un endpoint o una cola es decisión del bootstrap o de la spec.
- **Idioma coherente:** si el resultado es texto visible para el usuario, el criterio menciona que se muestra en catalán.

## 4. Ejemplos buenos y malos

| Mal | Problema | Mejor |
| --- | --- | --- |
| "La app debe ser rápida y sencilla" | Subjetivo, no verificable | "El listado de proyectos muestra el estado en menos de 2 s con 50 proyectos" |
| "Se debe poder gestionar todo" | Vago y enorme | "El propietario puede crear, consultar y archivar un proyecto" |
| "El backend usará PostgreSQL 17" | Decide arquitectura en el refinado | No va en el criterio; recogerlo como restricción si el usuario la expresó |
| "No hay errores" | No acota supuesto | "Si faltan campos obligatorios, no se crea el proyecto y se muestra un error en catalán" |

## 5. Cerrar el alcance

- Comprueba que **cada línea del alcance** tiene al menos un criterio asociado.
- Comprueba que **ningún criterio** entra en algo listado en "fuera de alcance".
- Comprueba que los supuestos que afectan al alcance se preguntaron o quedaron marcados como supuesto.
- Pide confirmación al usuario cuando un mismo requisito admita dos interpretaciones.

## Errores típicos

- Hacer una lista de funcionalidades sin "fuera de alcance".
- Escribir criterios que son en realidad tareas ("crear la tabla proyectos").
- Usar criterios compuestos con "y" que mezclan dos resultados.
- Omitir el caso de error en un flujo con validación.
- Convertir "más adelante" en compromiso del primer entregable.

## Criterios de calidad

- Alcance, fuera de alcance y criterios encajan entre sí sin contradicciones.
- Todos los criterios se pueden verificar por observación o por test.
- Cada criterio tiene una forma de verificación indicada.
- La arquitectura queda fuera del documento.
