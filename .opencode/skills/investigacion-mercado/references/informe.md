# Estructura del informe de mercado

## Formato y extensión

- Documento en español, markdown, ~1–2 páginas (orientativamente ≤ 150 líneas).
- Legible en 5 minutos: primero hallazgos, luego evidencia, luego recomendaciones y límites.
- Cada afirmación relevante cita una fuente (`[F1]`) o lleva la etiqueta `[Hipótesis]`.

## Plantilla

```markdown
# Informe de mercado — <servicio o mercado>

- Fecha: AAAA-MM-DD
- Alcance: (sector, ámbito geográfico, servicio)
- Encargo: (id si viene de un encargo)

## 1. Resumen
- Hallazgo 1: ...
- Hallazgo 2: ...
- Hallazgo 3: ...

## 2. Contexto y método
Qué se ha investigado, con qué fuentes y con qué límite de tiempo.

## 3. Análisis de competencia
Tabla comparativa (3–5 competidores) y frases clave.

## 4. Diferenciación
Huecos detectados y propuesta diferencial con su evidencia.

## 5. Validación de demanda
Señales a favor y en contra. Una conclusión por señal con su evidencia.

## 6. Recomendaciones
1. <Acción concreta> — evidencia: F1, F2. Prioridad: alta/media/baja.
2. ...

## 7. Límites y datos que faltan
- Qué no se ha podido comprobar y cómo se cubriría.

## Fuentes
| Id | Fuente | URL | Fecha de consulta | Tipo |
| --- | --- | --- | --- | --- |
| F1 | ... | https://... | AAAA-MM-DD | primaria |
```

## Reglas de redacción

1. **Resumen:** 3–5 hallazgos en una línea cada uno, con número de fuente al final si aplica.
2. **Hallazgo = afirmación + evidencia + implicación.** No escribas interpretaciones sin el dato que las soporta.
3. **Marcar hipótesis:** si una recomendación se basa en un supuesto no verificado, escribe `[Hipótesis]` y qué lo validaría.
4. **Recomendaciones accionables:** verbo + objeto + prioridad + evidencia. Ejemplo: "Analizar las reseñas de las agencias locales — evidencia F4 — prioridad media".
5. **Evidencia en contra visible:** no la escondas en una nota al pie; forma parte de la conclusión de demanda.
6. **Límites explícitos:** fuentes no accesibles (de pago), muestras pequeñas, ausencia de datos de precio, fecha de corte.
7. **Fuentes al final:** numeradas F1… en el orden en que se citan; cada una con URL y fecha de consulta. No pegues capturas largas ni artículos completos.

## Ejemplos de hallazgo y recomendación

| Mal | Bien |
| --- | --- |
| "Hay mucho mercado" | "4 de 5 agencias locales listan landing pages; solo 1 publica un caso de 3D (F1–F5)." |
| "Deberíamos ofrecer 3D" | "Diferenciar la oferta con experiencia 3D en la landing. Evidencia: F2, F5. Prioridad media. [Hipótesis] si el cliente objetivo valora 3D." |

## Errores típicos

- Empezar por la metodología y enterrar los hallazgos.
- Recomendaciones sin prioridad ni evidencia asociada.
- Fuentes citadas en el texto que no están en la tabla final (o al revés).
- Copiar la ficha de un competidor de su propia web sin contrastar con precios o reseñas.
- Informe sin sección de límites y que parece concluyente.

## Criterios de calidad

- Un lector entiende en el resumen qué sabemos, cuánto y qué hacer.
- Toda recomendación es trazable a evidencia o marcada como hipótesis.
- La tabla de fuentes permite revisar cada cita.
- Los límites y datos ausentes están claros.
- El informe tiene 150 líneas o menos y sirve de entrada a los requisitos.
