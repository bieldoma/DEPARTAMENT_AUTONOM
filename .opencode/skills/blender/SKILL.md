---
name: blender
description: Modelado en Blender 4.5 LTS por MCP replicando las hojas de referencia de ComfyUI (frontal, lateral, trasera, tres cuartos y cenital) con proporciones, escala real, piezas y materiales PBR, y exportación comparada a .glb optimizado para web; úsala al crear o modificar piezas 3D.
---

# Blender (modelado 3D)

## Objetivo

Producir piezas 3D que reproduzcan fielmente las hojas de referencia generadas en ComfyUI (vistas frontal, lateral, trasera, tres cuartos y cenital) y entregar un `.glb` optimizado para la web. Es la prioridad máxima del departamento de Diseño 3D: la fidelidad al modelo de referencia manda sobre la velocidad.

## Entorno

- Blender 4.5 LTS a través del MCP `blender` (add-on MCP activo, puerto 9876). Si Blender no está abierto o el MCP no responde, pídelo al propietario y registra el bloqueo; no inventes resultados ni archivos.
- Antes de tocar nada, inspecciona la escena (modo, selección, colecciones, unidades) con las herramientas del MCP.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/referencias-modelado.md](references/referencias-modelado.md) | Al recibir las hojas de referencia, medir proporciones, configurar escala y unidades, modelar por piezas y asignar materiales PBR. |
| [references/comparacion-exportacion.md](references/comparacion-exportacion.md) | Antes de exportar: renderizar cada vista, comparar contra la referencia, corregir diferencias y exportar/validar el `.glb`. |

## Reglas generales

- **Prioridad máxima**: replica la referencia con el mismo nivel de detalle en proporciones, escala real, número de piezas, materiales, texturas y acabados. No simplifiques ni inventes piezas que no estén en la hoja.
- Trabaja solo con las 5 vistas de referencia recibidas de ComfyUI. Si falta alguna vista o una medida clave, pídela antes de modelar; no la supongas.
- Unidades métricas con `unit scale = 1.0`, escala real (un coche mide lo que mide un coche) y origen en la base del objeto.
- Convención de escena: Z arriba y frente del objeto hacia −Y; el exportador glTF convierte a Y arriba.
- Modela por piezas separadas con nombres descriptivos en inglés (`car_body`, `wheel_front_left_01`), agrupadas en colecciones; no unas todo en una malla.
- Materiales PBR con Principled BSDF: color base fiel a la referencia/marca, roughness y metallic realistas, normal/bump o texturas cuando el acabado lo exija.
- Bisel y smooth shading controlado; normales hacia fuera; sin geometría oculta o duplicada innecesaria.
- Antes de exportar, renderiza desde cada vista y compara con la referencia. Si hay diferencias visibles, corrige y vuelve a comparar.
- Exporta `.glb` limpio (sin cámaras, luces ni helpers), con modificadores y transforms aplicados; el presupuesto de peso y compresión está en `optimizacion-3d-web`.
- No amplíes el alcance ni añadas animaciones, rigs o variantes no pedidas.

## Errores típicos

- Empezar a modelar sin haber mirado las cinco vistas o con una sola.
- Escala arbitraria (objeto de 2 cm o de 200 m) y unidades en pulgadas o sin aplicar escala.
- Unir todo en una sola malla y perder piezas que la referencia distingue.
- Materiales con roughness 0.5 por defecto, colores aproximados a ojo o texturas procedurales que glTF no exporta.
- Exportar sin comparar el render con la referencia; o comparar solo la vista frontal y olvidar la trasera y la cenital.
- Dejar en el `.glb` cámaras, luces, empties de ayuda o modificadores sin aplicar.
- Reportar éxito sin haber inspeccionado el archivo exportado.

## Criterios de calidad

- El render de cada vista coincide con la referencia en silueta, proporciones, piezas, color y acabado.
- Medidas reales verificadas y origen en la base; el objeto se apoya en el suelo sin atravesarlo.
- Cada pieza tiene nombre descriptivo y material PBR correcto; el número de materiales es contenido.
- El `.glb` se reimporta o inspecciona sin errores, con orientación y escala correctas.
- Peso y polígonos dentro del presupuesto de `optimizacion-3d-web`.
- Las diferencias aceptadas respecto a la referencia están anotadas con su motivo.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
