# T001 — Imágenes isométricas de las 8 salas

- Plan: 011-oficina-hexagonal
- Tarea: T001
- Subagente: agente-comfy

## Objetivo

Generar con ComfyUI local una imagen isométrica pixel-art por sala de la oficina, sin fondo visible.

## Contexto

- Estilo de referencia: oficina pixel-art isométrica con salas hexagonales/diamante (como las dos imágenes que adjuntó el propietario).
- Paleta y tonos: los de `src/game/config.js` (paredes cálidas, madera, plantas).
- Se usan en el mapa hexagonal del plan: sala de reuniones en el centro, 6 departamentos alrededor y despacho del CEO arriba.

## Pasos

1. Genera estas 8 imágenes (vista isométrica 2:1, pixel-art, sala completa ocupando ~80 % del lienzo, centrada, sin personajes, sin texto ni carteles legibles):
   - `sala-reuniones`: sala central con **mesa redonda tipo barbacoa** (braser/parrilla circular en el centro) y 8 sillas alrededor.
   - `departamento-analisis`: despacho con mesas, monitores, estanterías y pizarra.
   - `departamento-creativo`: mesas de diseño, pizarras, plantas y láminas.
   - `departamento-desarrollo`: escritorios con monitores y código.
   - `departamento-calidad`: escritorios con pantallas de pruebas y listas de comprobación.
   - `departamento-entregas`: escritorios con cajas y paquetes.
   - `departamento-diseno-3d`: escritorios con pantallas 3D e impresora 3D.
   - `ceo-office`: despacho de dirección con mesa grande, estantería y ventanal.
2. Fondo magenta plano (`#FF00FF`) o alfa transparente; nunca un fondo de escena.
3. Formato PNG de 1024×1024.
4. ComfyUI local con `comfy-mcp`, sin nodos de pago.

## Archivos

- Salida de ComfyUI; devuelve las rutas y una frase por imagen.

## Criterio de aceptación

- Las 8 imágenes generadas con la forma, el contenido y el formato indicados; rutas devueltas.

## Límites

- No editar archivos del proyecto.
