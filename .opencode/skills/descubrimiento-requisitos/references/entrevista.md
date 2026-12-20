# Entrevista de refinado

## Preparación

- Lee solo lo que el usuario haya aportado de su idea; no cargues el proyecto entero.
- Fija mentalmente el objetivo: terminar con problema, alcance, fuera de alcance, criterios, supuestos y dudas abiertas.
- Calcula entre 8 y 12 preguntas; si necesitas más, probablemente estás entrando en diseño y no en descubrimiento.

## Secuencia de bloques

1. **Problema y usuario:** ¿qué problema real quieres resolver y para quién? Si es la agencia digital autónoma, ¿qué debe poder hacer el propietario de principio a fin?
2. **Valor:** ¿qué cambia para el usuario cuando esto exista? ¿Qué hace hoy sin esto?
3. **Flujo actual o referente:** ¿cómo se resuelve hoy ese problema? ¿Qué te gusta y qué no de las alternativas que conoces?
4. **Resultado mínimo:** si solo pudieras entregar una cosa en la primera iteración, ¿cuál sería?
5. **Límites y datos:** ¿hay acciones que requieran aprobación explícita? ¿Qué datos no pueden salir o perderse? ¿Se usan servicios externos?
6. **Pantallas o textos visibles:** ¿en qué idioma deben verse los textos y errores? En este proyecto: catalán.
7. **Éxito:** ¿cómo sabrás que está bien hecho? Pide un ejemplo concreto de uso correcto.

No es obligatorio agotar todos los bloques: si una respuesta ya está clara, pasa al siguiente.

## Cómo preguntar

- **Una pregunta por mensaje.** Espera la respuesta y aprovecha lo dicho para la siguiente.
- **Ofrece opciones** cuando la pregunta es abstracta: "¿El primer entregable sería A, B o ambos?".
- **Pide ejemplos concretos** ante respuestas vagas: "¿Me das un ejemplo de encargo que querrías lanzar el primer día?".
- **Evita tecnicismos** de arquitectura; si el usuario los usa, anótalos como restricción expresada.
- **Reformula** para confirmar: "Entonces, ¿entiendo que X queda fuera por ahora?".

| Bien | Mal |
| --- | --- |
| "¿Qué debe poder hacer el propietario al entrar por primera vez?" | "¿Qué vistas, stores y endpoints necesitas?" |
| "¿Qué ocurre si el agente intenta publicar algo fuera?" | "¿Qué tal si añadimos autorizaciones, notificaciones y un chat?" |

## Clasificación de la información

| Tipo | Definición | Ejemplo | Tratamiento |
| --- | --- | --- | --- |
| Hecho | Lo ha afirmado el usuario | "No habrá login" | Se recoge tal cual |
| Supuesto | Lo has asumido tú | "Los textos visibles irán en catalán" | Se marca como supuesto y se pregunta si afecta al alcance |
| Duda abierta | Sin respuesta o contradictoria | "¿Se puede usar un servicio externo?" | Se lista; no se convierte en requisito |

Regla: una duda abierta **nunca** se resuelve inventando una respuesta. Si bloquea un criterio de aceptación, pregunta antes de cerrar; si no lo bloquea, se lista.

## Cierre de la entrevista

1. Resume en pocas frases el problema, el alcance y el fuera de alcance.
2. Pide confirmación al usuario solo de lo que esté dudoso.
3. Entrega el encargo con supuestos y dudas abiertas visibles.
4. Si el usuario pide cómo se hará técnicamente, responde que eso se decide en bootstrap y arquitectura.

## Errores típicos

- Lanzar todas las preguntas en un único mensaje.
- Preguntar por soluciones antes de entender el problema.
- Validar un supuesto como si fuera un hecho del usuario.
- Dejar una duda abierta escondida en el resumen.
- Alargar la entrevista con preguntas que no cambian ni alcance ni criterios.

## Criterios de calidad

- Cada pregunta ha sido respondida o listada como duda abierta.
- La clasificación hecho / supuesto / duda abierta está explícita en el encargo.
- Se han hecho una o dos preguntas de validación con ejemplo concreto de uso.
- El usuario podría reconocer su idea en el resumen sin sorpresas.
