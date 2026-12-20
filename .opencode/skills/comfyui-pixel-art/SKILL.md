---
name: comfyui-pixel-art
description: Cubre la generación de sprites y tilesets pixel-art con ComfyUI local a través del MCP comfy-mcp (prompts, tamaño, paleta, semilla y revisión); úsala al preparar assets para la oficina virtual en public/assets.
---

# Pixel-art con ComfyUI

## Objetivo

Obtener sprites de personajes y tilesets pixel-art usables en Phaser 3.90 con ComfyUI local, mediante el MCP `comfy-mcp` (`127.0.0.1:8188`), con solo nodos gratuitos y entregando las rutas al orquestador.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/sprites-tilesets.md](references/sprites-tilesets.md) | Redactar prompts de sprite y tileset, elegir tamaño y fondo, revisar el resultado y nombrar la salida. |
| [references/coherencia-nodos.md](references/coherencia-nodos.md) | Mantener coherencia de estilo entre assets con prompt base y semilla, y operar el flujo de trabajo con `comfy-mcp` sin adivinar nodos. |

## Reglas generales

- Antes de generar, llama a `server_info`. Si ComfyUI no responde en `127.0.0.1:8188`, informa del problema y no intentes arrancarlo salvo indicación expresa.
- Flujo base: `server_info` → `search_templates` → `run_template`/`generate_image` con nodos locales gratuitos → `job(action="wait")` → `fetch_outputs`. Si el trabajo es largo, usa `run_workflow(wait=False)` y consulta el `prompt_id`; nunca reenvíes un trabajo que ya sigue en marcha.
- Solo nodos gratuitos locales. Cualquier plantilla con nodos `API`/partner o `partner_generate` requiere confirmación explícita del orquestador; si no la hay, no se ejecuta.
- Los agentes de generación no editan archivos del proyecto ni copian assets a `public/assets/`: devuelven rutas, prompt, semilla y plantilla al orquestador.
- Prompt descriptivo en inglés (los modelos lo entienden mejor); nombres de archivo y claves en inglés; la comunicación con el orquestador, en español.
- Reutiliza un prompt base y una semilla aprobados; cambia una sola variable por iteración.
- Revisa siempre la imagen antes de entregarla: un sprite borroso, con texto o con varios personajes se descarta.
- No uses modelos o nodos de pago, no descargues modelos sin pedirlo y no toques workflows guardados del usuario.

## Errores típicos

- Ejecutar una plantilla etiquetada `API` (partner) por error y gastar créditos.
- Pedir "transparent background" al modelo y asumir que el PNG tendrá alfa real.
- Cambiar de semilla y de prompt a la vez entre versiones y no poder comparar.
- Editar el workflow o los archivos del proyecto en vez de devolver la ruta al orquestador.
- Copiar a `public/assets/` un sprite con fondo opaco o con rejilla visible.
- Reintentar infinidad de veces la misma petición con el mismo resultado determinista.

## Criterios de calidad

- [ ] Cada asset entregado tiene ruta, prompt, semilla, plantilla y dimensiones anotadas.
- [ ] El resultado es pixel-art nítido, sin antialias, sin texto ni marcas de agua.
- [ ] Los assets de un mismo personaje/tileset comparten paleta, escala y luz.
- [ ] El fondo es transparente real o neutro uniforme y así se indica al orquestador.
- [ ] No se ejecutó ningún nodo de pago sin confirmación explícita.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
