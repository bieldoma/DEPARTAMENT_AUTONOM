# Estructura de una spec

## Ubicación y nombre

- Ruta: `docs/planes/NNN-nombre/specs/NNN_nombre.md`.
- `NNN` del archivo = número de la tarea (`T001` → `001_nombre.md`).
- Nombre en minúsculas, con guiones y descriptivo (`003_e2e-mvp.md`).

## Cabecera y orden de secciones

1. **Título:** `# T00X — Título corto de la tarea`.
2. **Metadatos:** Plan, Tarea y Subagente.
3. **Objetivo:** 1–3 frases sobre el resultado que debe existir al terminar.
4. **Contexto:** qué existe ya, qué documentos base enlazar y punto de partida. No copies la documentación base.
5. **Alcance:** lista de lo que sí entra.
6. **Contratos:** API, eventos WebSocket y BD si aplica (ver `contratos-verificacion.md`).
7. **Archivos afectados:** crear / modificar, con rutas exactas entre backticks.
8. **Criterios de aceptación:** lista comprobable.
9. **Fuera de alcance / Límites:** qué no debe hacer el subagente.
10. **Notas de tests:** si hay que añadir o no tests y con qué prefijo; omitir si no aplica.

## Plantilla

```markdown
# T001 — Título de la tarea

- Plan: NNN-nombre
- Tarea: T001
- Subagente: implementador

## Objetivo
Resultado observable de la tarea en una o dos frases.

## Contexto
Qué existe y qué leer. Enlaces relativos a docs base si hacen falta.

## Alcance
- Punto 1.
- Punto 2.

## Contratos
### API
(ver ejemplo en contratos-verificacion.md; omitir si no aplica)

## Archivos afectados
- Crear: `ruta/exacta.js`
- Modificar: `ruta/exacta.vue`

## Criterios de aceptación
- Cuando <acción>, <resultado observable>.
- Ante <entrada inválida>, se muestra <error en catalán> y no se modifica la BD.

## Fuera de alcance
- No modificar otras vistas ni el esquema de BD fuera de los archivos listados.
```

## Convenciones de redacción

- Tiempo verbal: presente o imperativo; evita "se debería".
- Referencias a archivos con ruta exacta y entre backticks.
- Los textos visibles se citan entre comillas y en catalán si la interfaz los muestra.
- Identificadores de código en inglés (`projectId`, `GET /api/projects`); explicaciones en español.
- Si la tarea toca `src/game`, el subagente es `agente-phaser`; si es solo generación de imágenes, `agente-comfy`. El resto de código es del implementador.

## Ejemplo breve de criterio

| Poco verificable | Verificable |
| --- | --- |
| "El listado funciona bien" | "Con dos proyectos en BD, `GET /api/projects` responde 200 con un array de dos elementos y los campos `id`, `name` y `status`" |
| "Errores correctos" | "Al enviar `name` vacío, la API responde 400 con `{ error: 'El nom és obligatori' }` y no inserta fila" |

## Errores típicos

- Dejar "Contratos" vacío cuando la tarea expone un endpoint o modifica tabla.
- Omitir los archivos afectados o listar carpetas en vez de archivos.
- No incluir límites y que el implementador escriba tests que no tocaban o toque módulos ajenos.
- Superar las 150 líneas sin dividir la tarea.
- Escribir la spec con nombres de código en español o textos visibles en inglés.

## Criterios de calidad

- Un subagente nuevo entiende qué hacer sin abrir otras specs.
- Todas las rutas son reales y coherentes con la estructura del proyecto.
- Los criterios se pueden convertir en un test o en una comprobación manual.
- Los límites impiden cambios fuera de alcance.
