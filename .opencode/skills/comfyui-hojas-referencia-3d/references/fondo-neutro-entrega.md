# Fondo neutro y entrega a Blender

## Fondo e iluminación

- Fondo: color plano uniforme, sin degradado, sin textura, sin horizonte, sin suelo visible.
- Gris medio recomendado `#808080` (o `#B3B3B3` si el objeto es oscuro). Evita blanco puro (quema bordes) y negro (pierde silueta). Usa el mismo valor en las cinco vistas y compruébalo con el cuenta gotas.
- Iluminación difusa de estudio: `soft even lighting, no directional key light, no colored light, no rim light, no shadows`; sin reflejos especulares fuertes que oculten la forma.
- Sin sombra proyectada ni reflejo en el suelo: el modelador necesita ver la silueta y los volúmenes limpios.
- Si el modelo no respeta el fondo plano, insiste en el prompt ("flat solid #808080 background, no gradient") y usa el prompt negativo; no recortes el fondo a mano si se pierde la sombra de contacto del propio objeto.

## Escala y proporciones entre vistas

- Misma distancia focal y misma altura de cámara (a la mitad de la altura del objeto) en frontal, lateral, trasera y tres cuartos; cenital a 90° exactos.
- El sujeto ocupa ~80 % del alto del encuadre, centrado, con márgenes similares en todas las vistas.
- Compara las vistas con una guía horizontal: la coronilla, la cintura/plano medio y la base deben caer a la misma altura en píxeles (±5 %). Si una vista cambia de proporción, repítela.
- Revisa que el ancho de la silueta lateral y trasera sea coherente con la frontal (un objeto más ancho en la trasera indica que el modelo ha inventado geometría).

## Nombres de archivo y manifiesto

- Carpeta de entrega: `storage/references/<objeto>/` o la que indique la tarea; nunca dentro de `public/assets/` salvo que la spec lo pida.
- Nombres en minúsculas con guiones: `<objeto>-front.png`, `<objeto>-side.png`, `<objeto>-back.png`, `<objeto>-three-quarter.png`, `<objeto>-top.png`.
- Un archivo por vista, PNG sin recortes ni marcos añadidos.
- Entrega un manifiesto (en la respuesta al orquestador o como `manifest.json` en la carpeta de entrega):

```json
{
  "subject": "reception-desk",
  "units": "meters",
  "real_height": 1.05,
  "seed": 12345,
  "template": "<nombre de plantilla local>",
  "views": [
    { "name": "front", "file": "reception-desk-front.png", "size": [1024, 1024] },
    { "name": "side", "file": "reception-desk-side.png", "size": [1024, 1024] }
  ]
}
```

- Incluye en la respuesta prompt base, negativo y parámetros (pasos, cfg, sampler, modelo) para poder regenerar.

## Revisión antes de entregar

1. Fondo plano del mismo gris en todas las vistas (cuenta gotas en esquinas).
2. Ningún texto, logotipo, marca de agua ni recuadro generado.
3. Sujeto completo, sin cortes en extremidades, patas o tapa.
4. Misma altura y centro en todas las vistas; comparación lado a lado.
5. Colores y materiales idénticos entre vistas (mismo tono de madera, misma luz).
6. Archivos con el nombre correcto y manifiesto completo.

## Uso en Blender 4.5 LTS (referencia para el modelador)

- Añade cada imagen con `Add > Image > Reference` (Empty de tipo imagen). Sitúa y escala el Empty usando la altura real del manifiesto.
- Colocación orientativa con el eje frontal de Blender (-Y): frontal en `-Y` sin rotación; lateral derecha en `+X` rotada 90° en Z; trasera en `+Y` rotada 180° en Z; cenital en `+Z` rotada 90° en X; tres cuartos solo como consulta visual, no como vista ortográfica.
- En el Empty, usa el modo de profundidad `Front` o `Default` según prefieras y bloquea la selección para no moverla al modelar.
- Modela en vistas ortográficas (`Numpad 1`, `Numpad 3`, `Numpad 7`) y compara con la imagen de fondo; usa las referencias como guía, no como textura final.
- Si el modelo 3D se entrega a la web, las referencias no se copian a `public/` salvo que la spec lo pida.

## Errores típicos

- Fondo con viñeta o degradado que el modelo interpreta como parte de la escena.
- Sombras en el suelo que tapan la base del objeto.
- Vistas con distinto zoom y proporciones imposibles de reconciliar.
- Archivos llamados `comfy_0001.png` sin identificar la vista.
- Guardar la referencia en la carpeta pública del juego o sustituir assets existentes.

## Criterios de calidad

- [ ] Fondo y luz son uniformes y neutros en todas las vistas.
- [ ] Proporciones consistentes comprobadas visualmente (±5 % de altura).
- [ ] Nombres `<objeto>-<vista>.png` y manifiesto con seed, plantilla, parámetros y tamaños.
- [ ] La entrega indica cómo colocar las referencias en Blender o las rutas listas para que el modelador lo haga.
- [ ] Nada se ha escrito en el repositorio fuera de la carpeta de entrega acordada.
