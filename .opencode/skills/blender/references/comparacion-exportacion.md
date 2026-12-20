# Comparación y exportación

Antes de exportar, el modelo debe compararse visualmente con cada vista de la referencia y corregirse. Después se exporta un `.glb` limpio y optimizado para web.

## 1. Render de comprobación por vista

- Coloca una cámara ortográfica para frontal, lateral, trasera y cenital, encuadrada igual que la referencia; usa una cámara de perspectiva neutra (50-85 mm) para la vista de tres cuartos.
- Iluminación neutra de estudio (fondo claro y luz suave) para juzgar color y acabado, no para lucir el render.
- Renderiza las cinco vistas con la misma exposición y resolución que las referencias.

## 2. Comparación contra la referencia

1. Coloca cada render al lado de su vista de referencia; si puedes, superpón ambas al 50 % para detectar desviaciones de silueta.
2. Revisa en este orden: proporciones generales → piezas y elementos faltantes o sobrantes → materiales y color → acabados y detalles.
3. Anota cada diferencia con la vista donde se ve y la corrección concreta.
4. Corrige en Blender y repite el render de la vista afectada. No pases a exportar hasta que no queden diferencias visibles sin justificar.

Diferencias aceptables (solo si se anotan): detalle imposible de ver a la resolución de la referencia, simplificación acordada por presupuesto web o pieza oculta que no se ve desde ninguna vista.

## 3. Preparación de la exportación

- Aplica modificadores (o deja que el exportador los aplique), escala y rotación.
- Limpia la selección: solo las piezas del objeto, sin cámaras, luces, planos de suelo ni empties de ayuda.
- Unifica materiales repetidos y, si procede, une piezas estáticas del mismo material para reducir draw calls (`optimizacion-3d-web`).
- Revisa nombres de objetos y materiales; el visor web los usará para los controles interactivos.

## 4. Exportar .glb

```python
import bpy

bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.context.scene.objects:
    if obj.type == 'MESH':
        obj.select_set(True)

bpy.ops.export_scene.gltf(
    filepath="C:/ruta/proyecto/modelo.glb",
    export_format='GLB',
    use_selection=True,
    export_apply=True,
    export_yup=True,
    export_texcoords=True,
    export_normals=True,
    export_tangents=True,
    export_materials='EXPORT',
    export_cameras=False,
    export_lights=False
)
```

- `export_apply=True` aplica modificadores; `export_yup=True` deja Y arriba, listo para Three.js.
- Comprime con Draco o meshopt y ajusta texturas KTX2 según `optimizacion-3d-web`; no reexportes en bucle perdiendo calidad.

## 5. Validación posterior

- Reimporta el `.glb` en una escena vacía de Blender o inspecciónalo con `gltf-transform`: escala, orientación, piezas, materiales y peso.
- Comprueba que los nombres de materiales/objetos previstos para la interactividad existen y que el archivo abre sin errores.
- Registra ruta, peso, número de triángulos, materiales y diferencias aceptadas en la entrega.

## Errores típicos

- Exportar sin renderizar las vistas trasera y cenital.
- Comparar de memoria en vez de lado a lado y dejar pasar cambios de proporción.
- Exportar toda la escena (cámaras y luces incluidas) o sin aplicar modificadores.
- Exportar con ejes incorrectos y descubrir en Three.js que el objeto está tumbado.
- Dar por buena la exportación sin reimportar ni comprobar el peso.

## Checklist

- [ ] Render de las 5 vistas con encuadre comparable a la referencia.
- [ ] Comparación lado a lado hecha; diferencias corregidas o anotadas.
- [ ] Modificadores, escala y rotación aplicados; escena limpia.
- [ ] Materiales unificados y nombres de piezas/materiales correctos.
- [ ] `.glb` exportado en GLB, Y arriba, sin cámaras ni luces.
- [ ] `.glb` reimportado/inspeccionado: escala, orientación, materiales y peso.
- [ ] Ruta, peso, triángulos y decisiones anotados en la entrega.
