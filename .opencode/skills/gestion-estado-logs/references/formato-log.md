# Formato de log

## Ubicación y numeración

- Carpeta por rol: `docs/planes/NNN-nombre/logs/logs_<rol>/` (`logs_orquestador`, `logs_implementador`, `logs_tester`, `logs_revisor`, `logs_analista`); el bootstrap las crea con `.gitkeep`.
- Archivo: `NNN_nombre.md` (minúsculas con guiones), secuencial **por rol** dentro del plan desde `001`; no coincide con el número de tarea.
- Nombre: el de la spec/tarea (p. ej. `001_dashboard-config.md`) o un título corto para revisiones y escalados.

## Cabecera exacta

```markdown
# NNN — título corto

- Plan: NNN-nombre
- Tarea: T00X
- Agente: rol (modelo y variante)
- Fecha: AAAA-MM-DD
- Intento: 1 de 2 (o "analista" o "cierre")
```

- `Intento`: `1 de 2` o `2 de 2` en implementador/tester; `analista` en el log del analista; `cierre` en el log final del orquestador.
- `Agente`: rol y modelo con el que se ejecutó (p. ej. `implementador (hy4-flash high)`).

## Secciones obligatorias

```markdown
## Qué se hizo
Pocas frases.

## Por qué
Decisiones tomadas y alternativas descartadas.

## Archivos
- creado | modificado | leído: ruta

## Resultado
Criterio de aceptación: cumplido o no cumplido, con motivo.

## Problemas y pendientes
Lo que queda para la siguiente tarea.
```

- **Qué se hizo:** acciones concretas y resultado visible; sin narrar comandos triviales.
- **Por qué:** decisiones y alternativas descartadas; si no hubo decisión relevante, "Sin decisiones relevantes".
- **Archivos:** uno por línea con verbo `creado`, `modificado` o `leído` y ruta relativa desde la raíz del repo.
- **Resultado:** línea "Criterio de aceptación: cumplido|no cumplido — motivo"; el motivo es obligatorio en ambos casos. Si hay varios criterios, enuméralos.
- **Problemas y pendientes:** bloqueos, deuda, siguiente paso; si no hay, "Ninguno".

## Qué añade cada rol

- **implementador:** cambios realizados, archivos tocados, tests añadidos y comandos pasados. **tester:** comandos ejecutados, resultados, URL y pasos de Playwright MCP y si se reprodujo el fallo.
- **revisor:** veredicto (aprobado / no aprobado) e incumplimientos concretos. **analista:** causa raíz, propuesta y riesgo que asume. **orquestador:** descomposición, asignaciones, verificaciones, reaperturas, escalados y cierre.

## Ejemplo breve (implementador)

```markdown
# 001 — Vista de configuración

- Plan: 006-integracion-final
- Tarea: T001
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-20
- Intento: 1 de 2

## Qué se hizo
Añadido el dashboard con contadores reales y `Settings.vue` con versión, repo y estado de los MCP.
## Por qué
Se consultó la API existente en lugar de duplicar contadores.
## Archivos
- modificado: `src/client/views/DashboardView.vue`
- creado: `src/client/views/SettingsView.vue`
## Resultado
Criterio de aceptación: cumplido — contadores desde la API y los cuatro MCP en configuración.
## Problemas y pendientes
Ninguno.
```

## Errores típicos

- Olvidar `Intento` o poner "1 de 2" cuando ya es el segundo intento.
- `Archivos` con "varios" o sin verbo; pegar trazas enteras o diffs.
- Renombrar secciones ("Resumen", "Notas") o juntarlas.
- Escribir el log del intento 2 encima del intento 1.

## Criterios de calidad

- Cabecera y secciones idénticas a la plantilla, en ≤ ~150 líneas.
- `Resultado` dice explícitamente cumplido/no cumplido y por qué.
- Un lector que no estuvo en la sesión entiende qué pasó y qué queda.
