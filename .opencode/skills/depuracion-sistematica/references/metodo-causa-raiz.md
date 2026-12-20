# Método de causa raíz

## 1. Delimitar el fallo

- Identifica la tarea, su spec y los dos intentos fallidos (logs de implementador, tester y revisor).
- Escribe en una frase el fallo observable: qué prueba falla, qué endpoint o pantalla, con qué entrada y qué resultado esperado frente al obtenido.
- Comprueba el alcance: ¿falla siempre o solo en un caso?, ¿empezó en el intento 1 o en el 2?, ¿coincide con otro cambio del plan?

## 2. Recopilar evidencia

Fuentes permitidas al analista: logs de los intentos, spec, mensajes de error literales, salida de tests, encargo del orquestador y, si los permisos lo permiten, `git log`/`git diff` en lectura.

De cada evidencia anota:

- Fuente (archivo de log, test, mensaje) y fecha o intento.
- Texto literal del error (código HTTP, mensaje en catalán, stack resumido).
- Qué intentó ya el implementador y por qué no funcionó.

Si falta un log o un mensaje clave, dilo en lugar de suponer. Pide el dato concreto (por ejemplo, "falta la respuesta HTTP del test de approvals en el intento 2").

## 3. Formular hipótesis

Plantea entre 2 y 4 hipótesis concretas y contrastables. Para cada una indica:

- Qué predice que debería verse en los logs o tests.
- Evidencia a favor.
- Evidencia en contra o ausencia.
- Cómo se confirmaría o descartaría con los datos disponibles.

| Hipótesis | Predicción | Evidencia | Estado |
| --- | --- | --- | --- |
| H1: la validación rechaza un campo opcional | El error sería 400 VALIDATION_ERROR con `fields` | El log muestra 400 en el intento 2 | Confirmada |
| H2: falta migración | El log mostraría `relation does not exist` | No aparece en ningún log | Descartada |

## 4. Causa raíz

- Elige la hipótesis con evidencia suficiente y redacta la causa en una o dos frases: "el servicio X exige el campo Y como obligatorio, pero la spec lo define opcional; por eso el test T012 recibe 400".
- Distingue causa raíz de causas contribuyentes (por ejemplo, test desactualizado además de cambio de contrato).
- Si ninguna hipótesis se sostiene con la evidencia disponible, escribe "causa no determinada" y lista las comprobaciones pendientes. Está permitido y es preferible a inventar.
- Verifica la causa contra la spec: ¿el comportamiento esperado está escrito? ¿La spec es ambigua o contradictoria?

## 5. Comprobación propuesta

Define cómo se verificará que la causa es correcta:

1. Test o reproducción manual que falla con el estado actual.
2. Cambio propuesto aplicado por el implementador.
3. El mismo test pasa y no rompe los tests relacionados (`TXXX-`/`INT-NNN-`).

## Errores típicos

- Saltar de la primera hipótesis a la solución sin contrastarla.
- Confundir el último error de la consola con la causa (puede ser una consecuencia).
- Culpar al entorno sin comprobar si el fallo es reproducible y por qué.
- Basar la causa en un solo log ambiguo.
- Leer código de producción cuando el rol no lo permite.

## Calidad

El log del analista incluye: resumen del fallo, evidencia citada, tabla de hipótesis, causa raíz (o causa no determinada con datos que faltan) y verificación propuesta.
