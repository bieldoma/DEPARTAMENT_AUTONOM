---
name: git-flow-plan
description: Aplica la rama por plan plan/NNN-nombre, los commits conventional en español, el push del implementador y el merge a main con CI verde del revisor; úsala al crear ramas, commitear, publicar o fusionar cambios de un plan.
---

# Git flow por plan

## Objetivo

Que cada plan de cambio viaje en su propia rama, con historial legible y sin pisar `main`, y que solo se fusione cuando la revisión está aprobada y la CI en verde.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/ramas-commits.md](references/ramas-commits.md) | Al crear la rama del plan, preparar commits conventional en español y hacer push. |
| [references/merge-ci.md](references/merge-ci.md) | Al revisar el estado de la CI y al fusionar la rama en `main` (solo revisor). |

## Reglas generales

1. **Rama base:** `main`. **Una rama por plan:** `plan/NNN-nombre` (p. ej. `plan/001-fundacion-agencia`). No hay ramas por tarea.
2. **Reparto de acciones:**
   - **implementador:** crea la rama del plan al empezar el plan, hace commit de su trabajo y push a la rama del plan.
   - **revisor:** fusiona (`merge`) la rama del plan en `main` y hace push cuando la revisión está aprobada y la CI en verde.
   - **resto de agentes (refinador, bootstrap, orquestador, tester, analista, agente-phaser, agente-comfy):** solo lectura de git (`git status`, `git diff`, `git log`, `git show`).
3. **Prohibido para todos:** `reset`, `rebase` y `stash`. Si algo no encaja, se pregunta o se resuelve con un commit nuevo.
4. **Nunca push directo a `main`** salvo el merge+push del revisor. El implementador nunca hace push a `main`.
5. **Secretos fuera del repo:** `.env` y credenciales no se añaden ni se commitean; comprueba `git status` antes de `git add`.
6. **CI en verde como condición:** `.github/workflows/ci.yml` corre en cada push y pull request (Vitest + PostgreSQL y Playwright). Un plan no se marca `completado` con la CI en rojo.
7. **Commits en español**, con convención conventional commits; código e identificadores en inglés, sin mezclar archivos ajenos a la tarea.
8. **Sin reescritura de historia:** los commits ya publicados no se enmiendan ni se reordenan; se añade un commit nuevo.

## Errores típicos

- Crear una rama por tarea o commitear directo en `main`.
- Nombrar la rama distinta de la carpeta del plan (`plan/006-integracion` vs `plan/006-integracion-final`).
- Commitear `.env`, artefactos de build o `storage/projects/`.
- Mensajes tipo `cambios`, `fix` o `WIP` sin tipo ni alcance.
- Que el implementador fusione su propia rama en `main`.
- Usar `git reset`, `git rebase` o `git stash` para "arreglar" el working tree.
- Marcar el plan como completado con la CI de la rama en rojo.

## Criterios de calidad

- Existe una única rama `plan/NNN-nombre` por plan, con nombre idéntico al de `docs/planes/NNN-nombre/`.
- Todos los commits siguen `tipo(alcance): descripción` en español y se agrupan por cambio lógico.
- El push del implementador apunta a la rama del plan.
- El merge a `main` lo hace el revisor con la CI verde y luego verifica la CI en `main`.
- No aparece ningún secreto en el historial de la rama.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
