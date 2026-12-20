# Formato de spritesheets

## Cuadrícula base

- Una hoja por animación y personaje: `public/assets/sprites/<personaje>-<animacion>.png`.
- Filas fijas por dirección, siempre en este orden:

| Fila | Dirección | Clave | Vista |
| --- | --- | --- | --- |
| 0 | `down` | `down` | Frontal, mira al espectador |
| 1 | `left` | `left` | Perfil izquierdo |
| 2 | `right` | `right` | Perfil derecho |
| 3 | `up` | `up` | Espaldas |

- Columnas: 4 frames por animación en la hoja de referencia. Frame 0..3 de izquierda a derecha.
- Tamaño de frame sugerido: 32×48 o 48×48 px lógico, fijo por personaje y documentado en la constante de carga. Fondo PNG-32 transparente real (canal alfa), sin damero pintado.
- Escala de píxel única: todos los sprites de la oficina comparten el mismo "tamaño de píxel" aparente; no mezcles personajes dibujados a 16 px con otros a 32 px sin escalar con vecino más cercano.

## Márgenes y bleed

- La imagen debe medir exactamente `columnas × frameWidth` por `filas × frameHeight`. Comprueba: 4 columnas × 32 = 128 px de ancho; 4 filas × 48 = 192 px de alto.
- Sin margen exterior ni separación entre frames si usas `generateFrameNumbers` con spritesheet uniforme; el frame es la celda exacta.
- Si el generador añade márgenes, usa un atlas JSON en vez de recortar a mano, o elimina el margen antes de cargar.
- No hay bleed entre celdas porque no se escala la textura en GPU con filtro suave; aun así evita píxeles de un frame que crucen el borde de su celda.
- Deja al menos 1 px libre en los bordes del frame para brazos, pelo o sombra que sobresalgan; no recortes el personaje.

## Nombres de frames y archivos

- Archivo: `ceo-idle.png`, `dev-walk.png`, `designer-talk.png` (minúsculas, guiones).
- Si cargas con `this.load.spritesheet`, los frames son índices numéricos `0..15` en orden fila-mayor: fila 0 → 0–3, fila 1 → 4–7, fila 2 → 8–11, fila 3 → 12–15.
- Si cargas atlas JSON, nombra cada frame `<personaje>-<animacion>-<direccion>-<n>` (por ejemplo `ceo-idle-down-0`) para no depender de la posición.
- La hoja de animaciones se registra en `src/game/utils/` o en el load de la escena; no repartas índices mágicos por varios archivos.

## Atlas JSON (opcional)

```json
{
  "frames": {
    "ceo-idle-down-0": { "frame": { "x": 0, "y": 0, "w": 32, "h": 48 }, "rotated": false, "trimmed": false, "spriteSourceSize": { "x": 0, "y": 0, "w": 32, "h": 48 }, "sourceSize": { "w": 32, "h": 48 } },
    "ceo-idle-down-1": { "frame": { "x": 32, "y": 0, "w": 32, "h": 48 }, "rotated": false, "trimmed": false, "spriteSourceSize": { "x": 0, "y": 0, "w": 32, "h": 48 }, "sourceSize": { "w": 32, "h": 48 } }
  },
  "meta": { "image": "ceo-idle.png", "size": { "w": 128, "h": 192 }, "scale": "1" }
}
```

- Usa `"trimmed": false` para conservar el pivote y la línea de pies.
- Carga con `this.load.atlas('<clave>', 'assets/sprites/<archivo>.png', 'assets/sprites/<archivo>.json')`.
- `meta.image` debe ser el nombre del PNG junto al JSON; no rutas absolutas.

## Revisión de la hoja

1. Abrir la imagen al 100 % y comprobar que cada personaje está centrado en su celda y mira en la dirección de su fila.
2. Verificar que las cuatro filas tienen el mismo número de frames útiles y que ninguno queda vacío.
3. Comprobar que los pies quedan a la misma altura en todos los frames (misma línea de suelo).
4. Confirmar que no hay texto, marcas de agua, fondo opaco ni sombra fuera de la celda.
5. Anotar dimensiones finales, frameWidth/frameHeight y nombre de la clave usada.

## Errores típicos

- Imagen 128×190 en vez de 128×192: el último frame se corta o aparece bleed.
- Filas en orden `up/down/left/right` sin documentar: el personaje mira al revés.
- Generar un personaje con sombra fuera de la celda o fondo verde sin eliminar.
- Usar `trim` del empaquetador y descolocar el pivote.
- Nombres como `CEO IDLE final (2).png` en `public/assets/`.

## Criterios de calidad

- [ ] Dimensiones múltiplo exacto del frame; 4 filas en orden `down, left, right, up`.
- [ ] Fondo transparente real y píxeles nítidos sin halo.
- [ ] Nombres de archivo y claves siguen la convención y están documentados.
- [ ] Pies y pivote alineados en todos los frames.
