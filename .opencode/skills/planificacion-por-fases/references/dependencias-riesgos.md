# Dependencias y riesgos

## 1. Dependencias entre tareas

1. Para cada tarea, anota qué necesita **ya hecho** (archivo, esquema, contrato de API, evento, texto de interfaz).
2. Distingue dos tipos:
   - **Dependencia dura:** sin ella la tarea no puede terminar (p. ej. T003 consume el endpoint creado en T001).
   - **Dependencia blanda:** conviene que exista pero se puede trabajar con un acuerdo previo; si hay riesgo, conviértela en dura.
3. Ordena por dependencias: todas las predecesoras van antes en la numeración de tareas.
4. Comprueba que no hay ciclos (`T001 → T002 → T001`).
5. Las tareas sin dependencia mutua pueden ser paralelizables, pero **solo si no comparten archivos** y el orquestador puede verificar cada una por separado.

Registro recomendado en `plan.md` o en la spec de la tarea:

```markdown
## Dependencias
- Depende de: T001 (endpoint `POST /api/projects`)
- Bloquea a: T004 (pantalla de proyectos)
- Motivo: sin el contrato de respuesta no puedo consumir el listado
```

## 2. Dependencias con otros planes

- Si el plan necesita algo de un plan anterior, enlázalo en "Planes anteriores afectados" con ruta relativa.
- Si depende de un plan aún no completado, el plan nuevo no debe pasar al checkpoint hasta que el anterior cierre o se ajuste el orden.
- Nunca modifiques un plan `completado`: si hay que cambiar su resultado, va en el plan nuevo.

## 3. Detectar riesgos al planificar

Revisa estas fuentes de riesgo típicas en este proyecto:

| Riesgo | Señal | Mitigación al planificar |
| --- | --- | --- |
| Contrato de API ambiguo entre tareas | Dos tareas se referencian sin endpoint definido | Cerrar contrato en la spec de la tarea predecesora |
| Migración o cambio de esquema PostgreSQL | Otra tarea usa la tabla afectada | Poner migración y datos en la primera tarea; declarar dependencia |
| Integración con servicio externo o MCP | La tarea depende de herramienta que puede no estar | Declarar estado esperado y tarea de verificación temprana |
| CI lenta o inestable | Tests Playwright/PostgreSQL con esperas | Tarea de tests con criterio explícito y revisión de CI antes del cierre |
| Tarea sobredimensionada | La spec se va más allá de 150 líneas | Dividir la tarea antes del checkpoint |
| Alcance cambiante | El usuario añade ideas durante la planificación | Anotar fuera de alcance o plan nuevo; no ampliar en silencio |

## 4. Cómo registrar un riesgo

Lista breve en el plan o en la spec afectada:

```markdown
## Riesgos
- R1: Migración de tabla `projects` puede romper el listado (probabilidad media, impacto alto).
  Mitigación: T001 crea migración y T002 adapta el listado en la misma rama; test de regresión en T002.
```

Reglas:

- Máximo unos pocos riesgos por plan; los de baja probabilidad e impacto que no cambian decisiones se omiten.
- Cada riesgo con impacto alto o medio debe tener una mitigación concreta o una tarea de validación.
- Un riesgo que se materializa durante la ejecución no se ignora: pasa al log del orquestador y, si afecta al alcance, se pregunta al usuario.

## Errores típicos

- Declarar dependencias después de numerar tareas y que el orden quede incoherente.
- Suponer que dos tareas son independientes cuando ambas editan el mismo archivo.
- Convertir un riesgo en una vaga frase ("puede ser complejo") sin mitigación.
- Cambiar el orden de tareas aprobadas sin pedir el ok al usuario.

## Criterios de calidad

- Toda dependencia dura entre tareas está listada y respeta la numeración.
- No existen ciclos.
- Los riesgos relevantes tienen mitigación o tarea asociada.
- Las dependencias con planes anteriores están enlazadas.
