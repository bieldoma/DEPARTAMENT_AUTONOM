---
name: presentaciones
description: Estructura y exporta presentaciones breves del proyecto (portada, problema, propuesta, evidencia, plan y cierre; PDF/HTML revisado); úsala al crear diapositivas para el propietario, clientes o el equipo.
---

# Presentaciones

## Objetivo

Crear presentaciones cortas y defendibles sobre AI Agency Office, sus planes o sus entregables: una idea por diapositiva, datos verificables y exportación revisada a PDF o HTML.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/estructura-narrativa.md](references/estructura-narrativa.md) | Antes de escribir las diapositivas: orden narrativo, contenido por diapositiva, texto mínimo, datos verificables e idioma. |
| [references/exportacion.md](references/exportacion.md) | Al generar el HTML o el PDF: formato, impresión, fuentes, imágenes, ortografía y lista de comprobación final. |

## Reglas generales

- Extensión orientativa: 6–10 diapositivas, 16:9, 5–8 minutos de exposición. Si no cabe en ese límite, recorta; no reduzcas la letra.
- Orden fijo: portada → problema/contexto → propuesta → evidencia o demo → plan → cierre. Las diapositivas extra (equipo, riesgos) solo si se piden.
- Una idea por diapositiva y el título escrito como mensaje ("La oficina refleja el estado real de cada agente").
- Texto mínimo: cuerpo de 25–30 palabras como máximo; el detalle va en las notas del orador, no en la diapositiva.
- Todo dato cuantitativo o captura debe ser real y verificable; lo estimado o pendiente se etiqueta como tal.
- Idioma: según el destinatario y el proyecto. Por defecto, español para documentación interna; la interfaz y los textos de la demo se muestran tal cual en catalán, sin traducirlos ni mezclarlos.
- No inventes métricas, capturas, clientes ni fechas. Si falta un dato, escribe "pendiente / a validar" y dilo en notas.
- Entrega siempre el archivo final (HTML y/o PDF) en la carpeta acordada con nombre descriptivo y fecha; no dejes solo el borrador.

## Errores típicos

- Diapositivas con párrafos copiados de la documentación o de un plan.
- Varias ideas, tablas densas o capturas diminutas en una misma diapositiva.
- Demo en vivo sin plan B (captura o vídeo) y sin probar en la máquina de presentación.
- Datos sin fuente, fechas inventadas o "estimaciones" presentadas como resultados.
- Exportar sin revisar fuentes incrustadas, imágenes rotas, ortografía o cortes de página.
- Mezclar idiomas en títulos, capturas y notas.

## Criterios de calidad

- [ ] Sigue el orden portada, problema, propuesta, evidencia, plan y cierre.
- [ ] Cada diapositiva tiene un solo mensaje y texto mínimo legible.
- [ ] Cada cifra tiene fuente o se etiqueta como estimación/pendiente.
- [ ] El idioma es coherente y la UI de la demo se muestra en catalán.
- [ ] El HTML/PDF está revisado: fuentes, imágenes, enlaces, glifos y ortografía.
- [ ] El archivo final tiene nombre y ubicación claros y se ha abierto para comprobarlo.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
