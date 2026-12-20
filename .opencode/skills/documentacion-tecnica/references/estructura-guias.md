# Estructura de guías

## Esqueleto base

Cada guía nueva sigue este orden, omitiendo las secciones que no apliquen (no se dejan vacías):

1. **Título** (`# ...`) en una línea.
2. **Objetivo**: 1–2 frases sobre qué resuelve el documento y para quién es.
3. **Requisitos previos**: versiones (ver `docs/informacion_proyecto/stack.md`), permisos, servicios en marcha. Enlaza en vez de copiar versiones.
4. **Instalación / configuración**: pasos numerados; variables de entorno por nombre y para qué sirven (sin valores secretos).
5. **Uso**: ejemplo mínimo completo y, si hace falta, variantes.
6. **API o referencia**: tabla o lista de endpoints, funciones o archivos con tipo, ruta y descripción breve.
7. **Errores frecuentes**: síntoma → causa → solución, en 3–6 filas.
8. **Relacionados**: enlaces a documentos hermanos.

## Índice y enlaces

- Si el documento tiene más de 4 secciones, añade un índice breve al principio con enlaces internos (`[Instalación](#instalación)`) o a los documentos hijos.
- Enlaces relativos siempre desde la ubicación del archivo, por ejemplo `[Arquitectura](../informacion_proyecto/arquitectura.md)`.
- No uses enlaces a `C:\...`, `file://` ni a `http://localhost` como enlace; los comandos con URL local van dentro de un bloque de código.
- Comprueba cada enlace contra la ruta destino; si renombras un archivo, busca referencias con `grep` y actualízalas.

## Ejemplos

- Bloques de código con lenguaje declarado (`js`, `bash`, `sql`, `json`) y sin salida inventada.
- API: muestra método, ruta, cuerpo y respuesta reales del controlador; incluye errores visibles en catalán si el usuario los ve en la interfaz.

```http
POST /api/projects
Content-Type: application/json

{ "name": "Web corporativa", "clientId": "cli_123" }
```

Respuesta `201`: `{ "id": "prj_456", "name": "Web corporativa", "status": "active" }`.

- Ejemplos de interfaz: indica el texto exacto en catalán que verá el usuario y, entre paréntesis, su significado en español si el documento es técnico.
- Los ejemplos de código siguen `codigo-biel` (funciones declaradas, `for`, sin arrow functions, sin spread, sin `.find` ni `forEach`).

## Capturas y diagramas

- Solo si aportan: un flujo de eventos, una arquitectura de capas o una pantalla cuyo uso no se entiende con texto.
- Diagrama preferente en Mermaid o texto claro; si es imagen, guárdala en `docs/<ruta>/assets/` y enlázala con ruta relativa y texto alternativo descriptivo.
- Capturas de interfaz: sin datos personales, tokens ni correos reales; recorta lo irrelevante; idioma de la UI en catalán.
- No uses capturas de código ni imágenes decorativas; actualiza las capturas cuando cambie la pantalla.

## Estilo

- Frases cortas, voz activa, presente ("El backend valida..."); tablas para catálogos de campos o endpoints, listas numeradas para procedimientos y viñetas para opciones.
- Negrita solo para nombres de controles de UI o avisos; sin emojis ni signos de admiración.
- Vocabulario fijo del proyecto: interfaz de gestión, oficina virtual, backend, orquestador, plan, spec, tarea. Los nombres de archivo y carpeta en `código`; los valores por defecto, entre comillas si son literales.

## Plantilla corta

```markdown
# Título de la guía

Objetivo en una o dos frases.

## Requisitos previos
- ...

## Uso
1. ...

## Referencia
| Campo | Tipo | Descripción |
| --- | --- | --- |

## Errores frecuentes
| Síntoma | Causa | Solución |
| --- | --- | --- |

## Relacionados
- [Documento](../ruta.md)
```

## Errores típicos

- Párrafos de más de 5 líneas explicando historia del proyecto o empezar por el índice en vez del objetivo.
- Ejemplos con datos inventados que no coinciden con la respuesta real del backend; rutas relativas mal calculadas por copiar de otro nivel.
- Diagramas o capturas que repiten lo que ya dice el texto o están desactualizados.

## Criterios de calidad

- [ ] La guía tiene objetivo, requisitos, uso y referencia o enlace a ella; todos los enlaces son relativos y válidos (índice si hay más de 4 secciones).
- [ ] Los ejemplos son correctos, copiables y sin secretos; los mensajes de UI van en catalán.
- [ ] Diagramas o capturas aportan y tienen texto alternativo; el documento no supera las 150 líneas.
