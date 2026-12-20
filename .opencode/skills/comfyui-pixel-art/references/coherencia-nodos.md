# Coherencia de estilo y flujo con comfy-mcp

## Ficha de estilo del proyecto

Antes de generar un lote de assets, fija un ancla visual y repítela literalmente en todos los prompts:

```text
STYLE_ANCHOR: 16-bit pixel art, top-down three-quarter view, 1-pixel dark outline,
limited 16-color palette (#1b1f2a, #2e3440, #4c566a, #88c0d0, #a3be8c, #ebcb8b, #d08770, #bf616a, ...),
flat top-left lighting, no antialiasing, no gradients, crisp square pixels
```

- Describe al personaje con las mismas palabras en todas las variantes (no parafrasees "coleta castaña" por "pelo recogido").
- El tile de suelo y los personajes deben compartir escala de píxel y paleta; si el modelo no lo logra, genera referencias de paleta y repite los hex en cada prompt.
- Guarda el estilo, el prompt base, el negativo y la semilla en la respuesta u hoja de entrega para que el siguiente asset sea reproducible.

## Misma semilla, un cambio por iteración

- Usa la misma semilla para todas las vistas o frames de un mismo personaje y cambia solo la frase de dirección/estado o el elemento concreto.
- Si cambias de plantilla o de modelo, la semilla ya no es comparable: vuelve a fijar un ancla nueva y repite todas las variantes con ella.
- Para probar direcciones, orden recomendado: `front/down` (aprobada primero) → `right` → `left` (puede requerir ajuste de descripción) → `up`/back.
- Cambios de un solo parámetro: semilla, prompt, steps o cfg. Anota el valor de cada iteración.
- Límite de intentos orientativo: 3 por asset; si a la tercera no cumple, informa al orquestador con las imágenes y lo que falla.

## Flujo con las herramientas comfy-mcp

1. `server_info` para confirmar que ComfyUI local está en marcha. Si no responde, detente e informa.
2. `search_templates` con términos del tipo `pixel art`, `sprite`, `image`, `txt2img`, y revisa etiquetas: evita las plantillas `API` (nodos partner de pago) salvo confirmación explícita.
3. Si una plantilla local encaja: `fetch_template` para obtenerla o `get_template_schema` para ver sus claves de entrada; después `run_template(name, params=...)` con `out_path` y los parámetros del prompt, negativo, seed, steps y tamaño.
4. Para ajustar después de un primer trabajo, no reconstruyas el mapa a mano: usa `set_workflow_slot` sobre la plantilla o el mismo `prompt_id` con el cambio puntual.
5. Sigue la ejecución con `job(action="wait", prompt_id=...)`; si devuelve `timed_out: true`, vuelve a consultar o usa `job(action="status")`. No lances el mismo trabajo otra vez.
6. Descarga los resultados con `fetch_outputs(prompt_id, out_dir=...)`; revisa la imagen y, si no sirve, itera cambiando un solo parámetro.
7. Si ninguna plantilla local encaja, informa de las opciones y pide decisión; no caigas a `partner_generate` sin autorización explícita del orquestador.

## Nodos gratuitos y de pago

- Pregunta antes de gastar si el trabajo incluye cualquier nodo partner/API (DeepSeek, Gemini, Flux API, OpenAI, etc.), aunque el orquestador haya dado permiso genérico: solo vale una confirmación explícita para ese gasto.
- No adivines ids de nodos ni slots: cópialos de `get_template_schema`, `list_workflow_slots` o `get_job_status`.
- No descargues modelos pesados con `download_model` sin pedirlo; si falta un modelo, indica la carencia al orquestador.
- No llames a `install_node` ni `restart_comfyui` sin autorización; no modifiques workflows guardados del usuario.

## Ficha de entrega por asset

```text
asset: ceo-idle-down
ruta: <ruta absoluta del PNG descargado>
tamano: 512x512 (logico 32x48, fila down)
plantilla: <nombre> (local, nodos gratuitos)
prompt: <texto literal>
negativo: <texto literal>
seed: 12345 | steps: 20 | cfg: 7 | sampler: euler
fondo: magenta #FF00FF (requiere recorte) / transparente
estado: valido / a revisar (motivo)
```

- Entrega una ficha por archivo y agrupa las variantes de un mismo personaje.
- Incluye el `prompt_id` de ComfyUI para trazabilidad.

## Errores típicos

- Cambiar descripción, paleta y semilla entre dos versiones y no saber qué causó el cambio.
- Usar una plantilla con nodos `API` creyendo que todo comfy-mcp es gratuito.
- Reenviar un trabajo que seguía en cola tras un `timed_out`.
- Guardar resultados en `public/assets/` o editar el código del juego (fuera del alcance de generación).
- Mezclar assets de dos estilos visuales distintos en el mismo personaje.

## Criterios de calidad

- [ ] Todos los assets de un personaje comparten ancla de estilo, paleta y semilla base.
- [ ] Cada variante tiene ficha con ruta, prompt, negativo, semilla, plantilla y `prompt_id`.
- [ ] El flujo usó solo plantillas locales gratuitas y ningún nodo de pago sin confirmación.
- [ ] Los slots se leyeron de la herramienta, nunca se adivinaron.
- [ ] El orquestador recibe rutas y datos, no archivos modificados en el repositorio.
