# Flujo de trabajo

Documento común a todos los proyectos. Los prompts de cada agente están en `.opencode/agents/` del proyecto. Este documento describe cómo encajan entre sí.

## Roles

| Rol           | Tipo               | Modelo                   | Función                                                                    |
| ------------- | ------------------ | ------------------------ | -------------------------------------------------------------------------- |
| refinador     | primary (opcional) | deepseek-v4.1-flash high | Convierte una idea en un encargo claro para el bootstrap. No crea archivos |
| bootstrap     | primary            | claude-haiku-5-5 medium  | Entrevista y genera documentación, plan base y planes de cambio            |
| orquestador   | primary            | deepseek-v4.1-flash max  | Planifica, delega y verifica. No escribe código                            |
| implementador | subagent           | hy4-flash high           | Escribe el código de una tarea según su spec                               |
| tester        | subagent           | deepseek-v4.1-flash high | Escribe y ejecuta tests de backend y de cliente con Playwright MCP         |
| revisor       | subagent           | hy4-flash high           | Compara el código con la spec y las convenciones. No modifica nada         |
| analista      | subagent           | claude-haiku-5-5 high    | Diagnostica una tarea que ha fallado dos veces. No escribe código          |
| agente-phaser | subagent           | deepseek-v4.1-flash high | Implementa Phaser 3 solo en `src/game` (oficina virtual)                   |
| agente-comfy  | subagent           | deepseek-v4.1-flash high | Genera imágenes con ComfyUI local vía `comfy-mcp`. No edita archivos       |

Modelos en opencode: `opencode-go/<modelo>#<variante>`.

## Fases

1. **Refinado (opcional):** el usuario describe una idea en el refinador. El refinador hace preguntas y devuelve un encargo para el bootstrap. El usuario lo revisa y lo pega en el bootstrap.
2. **Bootstrap:** entrevista y genera la documentación del proyecto (si no existe) o un plan de cambio nuevo.
3. **Checkpoint:** el usuario aprueba `plan.md` y las specs. Sin ok no hay ejecución.
4. **Ejecución:** el orquestador recorre las tareas en orden y delega en los subagentes.
5. **Escalado:** tras dos intentos fallidos de una tarea, el analista propone una solución.
6. **Cierre:** el orquestador actualiza los módulos afectados, la memoria y el estado del plan. El revisor fusiona la rama del plan en `main` con la CI en verde.

## Ubicaciones

- Plantillas de agentes: `.opencode/agents/` del proyecto.
- Documentación del proyecto: `docs/informacion_proyecto/`.
- Módulos: `docs/informacion_proyecto/modulos/`.
- Plan base de arquitectura: `docs/plan.md`.
- Planes de cambio: `docs/planes/NNN-nombre/`.
- Plan: `docs/planes/NNN-nombre/plan.md`.
- Specs: `docs/planes/NNN-nombre/specs/NNN_nombre.md`.
- Logs: `docs/planes/NNN-nombre/logs/logs_<rol>/NNN_nombre.md`.
- Carpetas de logs: `logs_orquestador`, `logs_implementador`, `logs_tester`, `logs_revisor` y `logs_analista`. El bootstrap las crea al generar un plan, cada una con un `.gitkeep`.

## Numeración

- Planes: `NNN` secuencial (001, 002...).
- Tareas: `T001`, `T002`... en `plan.md`. Cada spec y cada log indican en su cabecera la tarea a la que pertenecen.
- Specs: `NNN` secuencial dentro del plan, que coincide con el número de su tarea.
- Logs: número secuencial por rol dentro de cada plan (`logs_implementador/001`, `logs_tester/001`...). Cada rol empieza en 001.
- Nombres de archivo en minúsculas, con guiones.

## Estados

- Plan: `pendiente de aprobación`, `en curso`, `completado`. Solo puede haber uno `en curso` a la vez.
- Tarea: `pendiente`, `en curso`, `hecha`, `reabierta`, `bloqueada`.
- Un plan `completado` no se modifica. Los cambios posteriores se hacen en un plan nuevo que lo referencia.

## Formato de log

Todos los roles usan la misma estructura:

```
# NNN — título corto

- Plan: NNN-nombre
- Tarea: T00X
- Agente: rol (modelo y variante)
- Fecha: AAAA-MM-DD
- Intento: 1 de 2 (o "analista" o "cierre")

## Qué se hizo
Pocas frases.

## Por qué
Decisiones tomadas y alternativas descartadas.

## Archivos
- creado | modificado | leído: ruta

## Resultado
Criterio de aceptación: cumplido o no cumplido, con motivo.

## Problemas y pendientes
Lo que queda para la siguiente tarea.
```

Los logs se escriben en el idioma indicado en `docs/informacion_proyecto/proyecto.md`. Cada log tiene como máximo unas 150 líneas.

Cada rol escribe su log al terminar:

- **implementador:** cambios y motivos.
- **tester:** comandos ejecutados, resultados y, si falla, cómo reproducirlo.
- **revisor:** veredicto e incumplimientos.
- **analista:** causa, propuesta y riesgo.
- **orquestador:** descomposición, asignaciones, verificaciones, reaperturas, escalados y cierre.

## Encargo y spec

Cada tarea recibe del orquestador: id, ruta de la spec, criterio de aceptación, nota del analista o del intento anterior si la hay, y la orden de escribir su log. Ningún agente lee las specs de otras tareas.

## Escalado

Dos intentos fallidos de una tarea activan al analista, que lee los logs de ambos intentos y la spec. Su propuesta llega al implementador como nota en el siguiente encargo. Si el analista tampoco encuentra solución, la tarea queda `bloqueada` y el usuario decide. Si el analista concluye que la spec es incorrecta o imposible, eso se comunica al usuario, no se resuelve en silencio.

## Cambios de alcance

Nadie modifica un plan aprobado ni su alcance sin el ok del usuario. Si una tarea lo necesita, el orquestador se detiene, registra el motivo en su log y pregunta.

## Git y GitHub

- Rama base: `main`.
- Una rama por plan: `plan/NNN-nombre`. La crea el implementador al empezar el plan.
- El implementador hace commit y push de su trabajo en la rama del plan.
- Al terminar el plan y pasar la revisión, el revisor fusiona la rama del plan en `main` (merge y push).
- Prohibido para todos los agentes: reset, rebase y stash. El resto de agentes solo lee git (`git status`, `git diff`, `git log`, `git show`).
- CI: GitHub Actions (`.github/workflows/ci.yml`) en cada push y pull request: tests de backend (Vitest + PostgreSQL) y de interfaz (Playwright). El plan no se marca `completado` si la CI está en rojo.

Esta regla se aplica en dos sitios: en los permisos de cada agente y en `opencode.jsonc`. Si uno de los dos falla, el otro sigue bloqueando.

## Playwright MCP

Solo el tester usa Playwright. Los demás agentes tienen esa herramienta denegada en sus permisos. El tester ejecuta las pruebas de cliente desde la interfaz y registra en su log la URL, los pasos y lo comprobado.

## Contexto

Cada agente lee `AGENTS.md`, después solo los documentos enlazados que necesita y el plan activo. Nunca carga el proyecto completo. Cuando un documento supera unas 150 líneas, se divide y se enlaza.

## Nada de contenido de proyecto

Este documento no contiene nombres, rutas ni tecnologías de ningún proyecto concreto. Eso va en `docs/informacion_proyecto/`.
