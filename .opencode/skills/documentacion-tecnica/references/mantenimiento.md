# Mantenimiento de la documentación

## Cuándo actualizar

- En el mismo cambio que el código, cuando se modifica: una ruta o nombre de archivo, un comando de npm, una variable de entorno, un endpoint, un esquema de base de datos, un evento WebSocket, una regla de negocio o el estado de un módulo.
- En `docs/informacion_proyecto/modulos/<modulo>.md`, actualiza la sección **Estado actual** con la fecha en formato ISO (`2026-12-20`) y una frase concreta de lo que existe.
- Los planes ya marcados como `completado` no se modifican; los cambios nuevos van en su propio plan.
- Si el cambio altera una decisión de arquitectura o una convención, actualiza el documento de `docs/informacion_proyecto/` que corresponda y, si procede, `AGENTS.md` (índice), sin tocar los demás.

## Fuente de verdad (un dato, un sitio)

| Dato | Vive en | No copiar en |
| --- | --- | --- |
| Índice del proyecto, reglas generales, permisos | `AGENTS.md` | Guías y README |
| Versiones y MCP | `docs/informacion_proyecto/stack.md` | Guías de instalación (enlazar) |
| Capas y responsabilidad | `docs/informacion_proyecto/arquitectura.md` | Módulos |
| Convenciones de idioma, tests y git | `docs/informacion_proyecto/convenciones.md` | Specs |
| Responsabilidad, flujo y estado de cada módulo | `docs/informacion_proyecto/modulos/<modulo>.md` | Guías duplicadas |
| Decisiones y tareas de un plan | `docs/planes/NNN-nombre/` | Documentación general |

- Cuando dos documentos dicen lo mismo, deja el detalle en la fuente de verdad y sustituye la copia por un enlace relativo.
- Tablas de endpoints o variables: si son largas, referencia al código o a un archivo único (`docs/informacion_proyecto/api.md`) en vez de repetirlas en cada guía.

## Documentación de usuario frente a técnica

- **Usuario** (quién es, qué hace y cómo se usa): pasos para instalar y arrancar el proyecto, qué hace cada pantalla, catálogo de errores visibles en catalán con su solución, preguntas frecuentes. Sin detalles de tablas, clases ni endpoints.
- **Técnica** (cómo está hecho): capas, módulos, endpoints con método/ruta/payload, esquema de base de datos, eventos, variables de entorno, decisiones y pruebas. Sin pasos obvios de uso.
- Un mismo archivo no mezcla ambas audiencias: si una guía necesita las dos, separa en `docs/guias/usuario/` y `docs/guias/tecnica/` y enlaza una desde la otra.

## Procedimiento al cerrar una tarea o plan

1. Identifica archivos y símbolos tocados; busca en `docs/` y `AGENTS.md` cualquier mención con `grep` o el buscador del editor.
2. Actualiza rutas, comandos, tablas de entorno, ejemplos y capturas afectadas. Si un ejemplo ya no funciona, corrígelo, no lo borres sin sustituto si la guía lo necesita.
3. Actualiza **Estado actual** del módulo y la fecha; no toques planes completados.
4. Elimina contenido obsoleto en vez de dejarlo comentado o marcado como "pendiente antiguo".
5. Comprueba enlaces relativos, que cada archivo modificado sigue por debajo de 150 líneas y que no aparecen secretos (`grep` de claves, tokens, contraseñas).
6. Si un documento creció, divídelo en dos con un índice que enlace ambos.

## Señales de alarma

- La misma tabla aparece en dos o más archivos: corrige una y las demás quedan mienten.
- Un plan cerrado se vuelve a editar para reflejar cambios nuevos: debe ir en un plan nuevo.
- Variables de entorno listadas con valores reales: borra el valor y deja solo el nombre.
- Guías que describen archivos que ya no existen o comandos que fallan.
- Dos documentos que empiezan con "Introducción" y repiten el objetivo del proyecto.

## Errores típicos

- Escribir la documentación al final del plan y no abrirla al cambiar el código.
- Copiar el bloque de un documento hermano "porque queda completo".
- Actualizar el plan completado en vez del estado del módulo.
- Mezclar en la guía de usuario detalles internos de por qué falla una consulta SQL.
- Dejar una sección "Pendiente" sin enlace que explique qué falta y dónde se decide.

## Criterios de calidad

- [ ] Todo cambio de código tiene su reflejo en la documentación afectada.
- [ ] Cada dato vive en un único documento y los demás enlazan a él.
- [ ] La documentación de usuario y la técnica no se mezclan.
- [ ] Ningún plan completado ha sido editado; los estados llevan fecha actual.
- [ ] No hay secretos, enlaces rotos ni documentos por encima de 150 líneas.
