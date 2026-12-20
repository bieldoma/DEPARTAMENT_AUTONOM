# Estructura narrativa

## Esquema fijo (8 diapositivas)

| # | Diapositiva | Propósito | Contenido máximo |
| --- | --- | --- | --- |
| 1 | Portada | Identificar | Título, subtítulo (una línea), autor o equipo, fecha, versión |
| 2 | Problema | Por qué importa | 3 viñetas con situación, coste o riesgo; un dato o "hipótesis a validar" |
| 3 | Propuesta | Qué es | Una frase de definición + 3 bloques de cómo funciona + diagrama simple |
| 4 | Evidencia / demo | Demostrar | Captura o enlace, resultado medido, estado real (hecho / en curso / pendiente) |
| 5 | Plan | Cómo se lleva a cabo | Tabla de 3–5 filas: fase, entregable, responsable, hito o fecha |
| 6 | Cierre | Qué decisión se pide | Petición concreta, próximos pasos, contacto |

- Las diapositivas 2–6 pueden duplicarse (por ejemplo dos de demo o dos de plan) hasta 10; no añadas secciones nuevas sin pedirlo.
- Si el público solo quiere ver la demo, mantén 1, 3, 4 y 6 y dilo en notas.
- La versión del plan y del proyecto debe coincidir con `docs/informacion_proyecto/memoria.md` o la spec vigente.

## Título = mensaje

- Mal: "El problema". Bien: "La agencia pierde horas coordinando agentes a ciegas".
- Mal: "Arquitectura". Bien: "Vue gestiona, Phaser muestra y el backend decide".
- El título es una afirmación de 8–12 palabras; el cuerpo la sostiene, no la repite.

## Texto mínimo

- Cuerpo: máximo 25–30 palabras por diapositiva; viñetas de 6–8 palabras; máximo 3 viñetas o 4 cifras.
- Jerarquía: título 30–36 pt, cuerpo 20–24 pt, nota al pie 12–14 pt. Nada por debajo de 12 pt.
- Una tabla por diapositiva como máximo y con 5 filas o menos; el resto va a notas o anexo.
- Si un contenido no cabe, se parte en dos diapositivas o se mueve a notas; no se reduce la letra.
- Sin párrafos, sin siglas sin desarrollar la primera vez (API, CEO, MCP, WebSocket) y sin decoración que compita con el mensaje.

## Datos verificables

- Cada cifra indica fuente y fecha: `Fuente: memoria.md, 2026-12-20` o el informe/medición concreta.
- Diferencia siempre: hecho medido, estimación y pendiente. Ejemplo: "3 de 6 módulos con backend (implementado); oficina Phaser: pendiente".
- No uses porcentajes de progreso inventados ni "x2" sin medición; si no hay medición, muestra el criterio cualitativo.
- Capturas y demos: deben ser de la versión actual; si son maquetas, etiquétalas "maqueta".
- Enlaces y referencias: que funcionen o estén en notas con ruta relativa.

## Demo y evidencia

- Indica qué se va a ver y qué no en una línea antes de la demo.
- Plan B obligatorio: captura o vídeo pregrabado por si falla la red o el servidor, guardado en la misma carpeta.
- Si la demo usa datos de prueba, no muestres nombres de clientes reales, tokens ni datos personales.
- El estado de la demo debe coincidir con el plan: no presentes como terminado algo pendiente.

## Notas del orador

- 2–3 frases por diapositiva: qué decir, qué omitir y qué pregunta se espera.
- Incluye en notas las fuentes completas, cifras de apoyo y el plan B de la demo.
- No leas la diapositiva; las notas desarrollan el mensaje.

## Idioma

- Presentación por defecto en español para documentos internos y planes.
- Si el destinatario es un cliente o el propietario pide otro idioma, usa ese idioma de forma consistente en toda la presentación.
- La UI que se muestre en capturas o demo mantiene el catalán de la aplicación; no se traduce la captura. En el texto, explica en el idioma de la presentación lo que se ve.
- Nombres de productos, marcas y roles del proyecto tal como aparecen en la documentación.

## Errores típicos

- Portada con agenda/índice de 8 líneas.
- Diapositiva de problema sin impacto ni dato, solo opiniones.
- Plan con fechas pero sin responsables o sin entregable verificable.
- Demo sin plan B, con datos reales de cliente o con la versión antigua.
- Cierre que resume todo en vez de pedir una decisión.

## Criterios de calidad

- [ ] La presentación sigue el esquema fijo o documenta por qué lo acorta.
- [ ] Cada título es un mensaje y cada diapositiva tiene una sola idea.
- [ ] El texto no supera el límite y las notas llevan el detalle.
- [ ] Cada cifra y captura es real, actual y está etiquetada como hecho, estimación o pendiente.
- [ ] Hay plan B para la demo y el cierre pide una decisión concreta.
