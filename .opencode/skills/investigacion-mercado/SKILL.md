---
name: investigacion-mercado
description: Produce un informe breve y trazable de fuentes citadas, análisis de competencia, diferenciación y validación de demanda; úsala cuando el departamento de Análisis investigue un mercado o servicio antes de definir requisitos.
---

# Investigación de mercado

## Objetivo

Reducir la incertidumbre de un encargo (mercado, competencia, demanda) con evidencia verificable y fechada, y entregar un informe corto que alimente los requisitos funcionales y técnicos. No es un ensayo: cada afirmación relevante debe poder rastrearse a una fuente o marcarse como hipótesis.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/fuentes-analisis.md](references/fuentes-analisis.md) | Al buscar y registrar fuentes, analizar competidores, buscar diferenciación y validar demanda. |
| [references/informe.md](references/informe.md) | Al redactar y revisar el informe final (estructura, hallazgos, recomendaciones y límites). |

## Reglas generales

1. **Cada afirmación relevante lleva fuente o etiqueta `[Hipótesis]`.** Sin fuente y sin etiqueta no vale.
2. **Toda fuente se registra con título, URL y fecha de consulta.** Los datos numéricos llevan fecha del dato si está disponible.
3. **Separar evidencia de interpretación:** primero el dato, después qué implica; no presentar una opinión de la competencia como hecho.
4. **No inventar cifras ni completar huecos.** Si falta un dato: "evidencia insuficiente" y qué habría que medir.
5. **Priorizar fuentes primarias y comprobables** (web y precios públicos del competidor, documentación oficial, reseñas reales) sobre agregadores y opiniones sueltas.
6. **Alcance acotado:** definir desde el principio qué mercado/servicio se estudia y qué queda fuera; no investigar de más.
7. **El informe es breve** (unas 1–2 páginas, orientativamente ≤ 150 líneas), en español, legible en 5 minutos, con hallazgos, evidencia, recomendaciones y límites.
8. **No decide la solución técnica ni el alcance del proyecto:** eso son los requisitos y el plan; la investigación solo recomienda.
9. **Si el encargo viene con un sector o país concreto**, ceñir el análisis a ese ámbito y decirlo en el método.

## Errores típicos

- Listar competidores sin analizar propuesta, precios y puntos fuertes/débiles.
- Confundir volumen de fuentes con calidad; diez enlaces sin fecha no valen más que tres verificados.
- Presentar una tendencia o una opinión única como demanda validada.
- Informe de diez páginas que nadie lee o que no lleva a ninguna recomendación.
- Recomendaciones sin vínculo con la evidencia que las respalda.
- Omitir los límites y los datos que faltan.

## Criterios de calidad

- Cada hallazgo tiene evidencia debajo o está marcado como hipótesis.
- Toda fuente tiene URL, título y fecha de consulta; los enlaces funcionan.
- El análisis de competencia compara 3–5 competidores con los mismos criterios.
- La diferenciación se apoya en un hueco observado, no en una intuición.
- La validación de demanda distingue señal de opinión y reconoce la evidencia en contra.
- Las recomendaciones son accionables y priorizadas.
- Los límites del estudio son explícitos.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
