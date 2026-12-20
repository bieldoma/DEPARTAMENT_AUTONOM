# Referencias y modelado

Proceso para replicar en Blender el objeto de las hojas de referencia de ComfyUI con fidelidad de proporciones, escala, piezas y materiales.

## 1. Recibir y estudiar las hojas de referencia

- Guarda las vistas en la carpeta del proyecto con nombres claros: `ref_frontal`, `ref_lateral`, `ref_trasera`, `ref_tres_cuartos`, `ref_cenital`.
- Ábrelas todas y descríbelas antes de tocar la escena: forma general, piezas visibles, materiales, colores y detalles distintivos.
- Comprueba que las cinco vistas son coherentes entre sí. Si falta una vista, hay contradicciones o baja resolución para un detalle, pide una nueva generación; no improvises.

## 2. Medir proporciones y escala

- Anota ratios clave de la referencia: alto/ancho, fondo/alto, posición de ejes, ruedas, asas, biseles y subdivisiones.
- Fija la escala real del objeto en metros (silla ≈ 0.85 m de alto, coche ≈ 4.3 m de largo, taza ≈ 0.09 m). Si el brief no la da, deduce una razonable y anótala.
- Toma 3-5 medidas guía (ancho total, alto total, fondo total, altura de un elemento característico) y úsalas como referencia al modelar.

## 3. Preparar la escena

```python
import bpy

scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0
```

- Limpia la escena por defecto (cubo, cámara, luz) o crea una colección propia por pieza/grupo.
- Orienta el frente del objeto hacia −Y y la base en Z = 0; el origen del objeto, en el centro de la base.
- Trabaja en modo Objeto para crear y en modo Edición/escult usando `bmesh` cuando edites malla; haz flush y vuelve a Object antes de continuar.

## 4. Blockout y modelado por piezas

1. Blockout con primitivas a las medidas guía; compara la silueta frontal y lateral contra la referencia.
2. Separa el objeto en piezas con nombre en inglés (`body`, `lid`, `wheel_front_left`, `handle`); no unas piezas que la referencia muestra distintas.
3. Añade detalle pieza a pieza (biseles, nervios, huecos, remaches) mirando la vista que lo muestra (trasera y cenital incluidas).
4. Usa modificadores (Bevel, Subdivision, Mirror, Boolean) sin aplicar hasta que el resultado sea estable; revisa el orden.
5. Controla el conteo de polígonos: detalle donde se ve y presupuesto para la web (`optimizacion-3d-web`).

## 5. Materiales PBR

- Crea un material por acabado, no por pieza; así reduces draw calls.
- Ajusta el Principled BSDF: `Base Color` (convierte el hex sRGB a lineal para que coincida), `Metallic` (0-1), `Roughness` (0-1), `Normal`/`Bump` para texturas.
- Valores orientativos: pintura de coche metallic 0.6-0.8 y roughness 0.2-0.35; plástico roughness 0.5; goma roughness 0.85; madera barnizada roughness 0.4.

```python
material = bpy.data.materials.new(name="car_paint")
material.use_nodes = True
bsdf = material.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (0.816, 0.129, 0.098, 1.0)
bsdf.inputs["Metallic"].default_value = 0.7
bsdf.inputs["Roughness"].default_value = 0.28
```

- Texturas de imagen (difusa, normal, roughness) empaquetadas en el `.glb`; si el acabado exige procedural (ruido, máscaras), hornéalo a textura, porque glTF no exporta nodos procedurales.
- Asigna los materiales por pieza y revisa que no queden materiales vacíos ni colores por defecto.

## 6. Acabados y limpieza

- Bisel en aristas que en la referencia tienen brillo; smooth shading con Auto Smooth/Weighted Normal donde corresponda.
- Aplica escala y rotación antes de exportar; normales hacia fuera; sin vértices sueltos ni geometría interna invisible.
- Revisa desde las cinco direcciones antes de pasar a la comparación final.

## Errores típicos

- Modelar solo con la vista frontal y descubrir en la cenital que las proporciones de fondo están mal.
- Mantener el cubo por defecto o unidades en pulgadas.
- Escala 100 o 0.01 aplicada a la exportación "para que se vea".
- Materiales procedurales que se pierden al exportar o roughness 0.5 en todo.
- Nombres `Cube.001`, `Cylinder.003` que impiden localizar piezas después.

## Checklist

- [ ] Las 5 vistas revisadas y coherentes; medidas guía anotadas.
- [ ] Unidades métricas, escala real y orientación −Y / Z arriba.
- [ ] Blockout validado contra frontal y lateral antes del detalle.
- [ ] Piezas separadas con nombres en inglés y colecciones ordenadas.
- [ ] Materiales PBR con parámetros realistas y texturas empaquetadas.
- [ ] Escala aplicada, normales correctas y escena limpia.
