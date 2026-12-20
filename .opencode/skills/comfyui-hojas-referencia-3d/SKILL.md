---
name: comfyui-hojas-referencia-3d
description: Genera con ComfyUI hojas de referencia multi-ángulo de un objeto o personaje (misma semilla y prompt base, fondo neutro, escala coherente) para modelar en Blender; úsala al preparar referencias de un modelo 3D.
---

# Hojas de referencia 3D con ComfyUI

## Objetivo

Producir un juego de imágenes de referencia por objeto o personaje (frontal, lateral, trasera, tres cuartos y cenital) coherentes entre sí, con fondo neutro, para que el departamento de Diseño 3D modele en Blender 4.5 LTS.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/prompt-base-vistas.md](references/prompt-base-vistas.md) | Escribir el prompt base y el negativo, fijar semilla y parámetros, y generar cada vista con una sola variable cambiada. |
| [references/fondo-neutro-entrega.md](references/fondo-neutro-entrega.md) | Asegurar fondo e iluminación neutros, revisar proporciones, nombrar archivos y entregar las referencias a Blender. |

## Reglas generales

- Usa el MCP `comfy-mcp` con ComfyUI local (`127.0.0.1:8188`). Solo nodos gratuitos locales; cualquier nodo partner/API requiere confirmación explícita del orquestador.
- Primero `server_info`: si ComfyUI no responde, informa y no intentes arrancarlo salvo indicación.
- Una vista por imagen. No pidas una lámina con varias vistas en una sola generación: las escalas y proporciones no coinciden.
- Todas las vistas comparten el mismo prompt base, negativo, modelo, resolución, pasos, cfg y **la misma semilla**. Solo cambia la frase de cámara.
- Describe el sujeto con las mismas palabras en todas las vistas y con la misma paleta; no parafrasees entre una vista y otra.
- Fondo uniforme y neutro, iluminación difusa sin color, objeto completo y centrado con margen, sin texto ni marcas de agua.
- El agente de generación no edita archivos del proyecto: descarga a una carpeta de trabajo/entrega y devuelve rutas, prompt y semilla al orquestador.
- Revisa cada imagen antes de darla por válida; un recorte, fondo con degradado o texto generado invalida la vista.

## Errores típicos

- Generar cada vista con una semilla distinta y obtener objetos diferentes.
- Pedir "turnaround sheet" o "character sheet" en una imagen: vistas con escala y detalles incoherentes.
- Iluminación dramática, luces de color o sombras duras que confunden al modelar.
- Fondo blanco quemado o con degradado que impide recortar siluetas.
- Nombres genéricos (`output_1.png`) o vistas sin identificar en la entrega.
- Añadir texto o etiquetas dentro de la imagen para indicar la vista.

## Criterios de calidad

- [ ] Existen las cinco vistas (frontal, lateral, trasera, tres cuartos, cenital) o las que pida la spec, cada una en su archivo.
- [ ] Misma semilla y mismos parámetros en todas; solo varía la vista.
- [ ] Fondo uniforme idéntico y luz neutra en todo el juego.
- [ ] Sujeto completo, centrado y a escala consistente entre vistas.
- [ ] Sin texto, logos, marcas de agua ni objetos extra.
- [ ] Nombres claros y ficha de entrega con rutas, semilla, plantilla y prompt.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
