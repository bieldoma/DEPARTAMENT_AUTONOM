# Revisión, merge a main y CI

## 1. Quién puede hacer qué

| Acción | implementador | revisor | resto de agentes |
| --- | --- | --- | --- |
| Leer git (`status`, `diff`, `log`, `show`) | Sí | Sí | Sí |
| Crear/cambiar a rama `plan/NNN-nombre` | Sí | Sí | No |
| `add` + `commit` en la rama del plan | Sí | No | No |
| `push` a la rama del plan | Sí | No | No |
| `merge` de `plan/NNN-nombre` en `main` | No | Sí | No |
| `push` a `main` | No | Sí (solo tras merge aprobado) | No |
| `reset`, `rebase`, `stash` | Prohibido | Prohibido | Prohibido |

Ningún agente hace `merge` de su propio trabajo (implementador y tester no fusionan).

## 2. Antes de fusionar (lo comprueba el revisor)

- [ ] Todos los logs de tareas y revisiones están en la rama del plan.
- [ ] Veredicto de revisión favorable (log del revisor con "aprobado" y sin incumplimientos abiertos).
- [ ] El plan está cerrado en cuanto a tareas: todas `hecha`, módulos y memoria actualizados.
- [ ] La rama del plan tiene push y su CI en verde: workflow `.github/workflows/ci.yml` con backend (Vitest + PostgreSQL) y cliente (Playwright).
- [ ] `git status` limpio en la rama del plan.
- [ ] No hay secretos ni archivos fuera de lugar en el diff contra `main`.

Si algo de la lista falla, **no se fusiona**: se escribe el motivo en el log del revisor y se avisa al orquestador para reabrir la tarea correspondiente.

## 3. Fusionar (revisor)

1. Cambia a `main` y actualízala:
   ```bash
   git switch main
   git pull --ff-only
   ```
2. Fusiona la rama del plan sin reescribir historial (sin rebase ni squash):
   ```bash
   git merge --no-ff plan/NNN-nombre -m "merge: integrar plan NNN-nombre en main"
   ```
   Si hay conflictos, no los resuelvas a ciegas: anótalos en el log y devuelve el problema al orquestador.
3. Publica `main`:
   ```bash
   git push origin main
   ```
4. Comprueba que el commit de merge está en `main` y que la CI de `main` arranca en verde.
5. Anota en el log del revisor (sección `Resultado`): veredicto, estado de CI de rama y de `main`, y commit de merge.

Solo después de esto el orquestador puede pasar el plan a `completado` (si aún no lo ha hecho, lo hace ahora).

## 4. Si la CI está en rojo

- **En la rama del plan (antes del merge):** no se fusiona. El orquestador reabre la tarea responsable con la nota del fallo; el implementador corrige en la rama del plan con un commit nuevo y push. La rama no se elimina ni se reinicia.
- **Tras el merge en `main`:** se avisa al usuario y al orquestador; no se toca el plan si ya estaba `completado`; la corrección se planifica en un plan nuevo que referencia al anterior.
- Nunca se marca `completado` con la CI en rojo ni se usa `--force` para saltarse la protección.

## 5. Prohibiciones en git

- `git reset` (de cualquier tipo), `git rebase` (incluido `pull --rebase`) y `git stash`.
- `git push --force` o `--force-with-lease`.
- Hacer commit directo en `main` fuera del merge del revisor.
- Borrar o renumerar logs, ramas o commits ya publicados.

## Errores típicos

- El implementador hace push a `main` o fusiona su propia rama.
- El revisor fusiona con la CI todavía en ejecución o en rojo.
- "Arreglar" el historial con rebase o reset antes de fusionar.
- Resolver un conflicto de merge eligiendo una versión sin revisar.
- Fusionar antes de que el orquestador actualice módulos y memoria.
- Olvidar publicar `main` tras el merge y creer que el cambio ya está integrado.

## Criterios de calidad

- El historial de `main` muestra un merge por plan con el mensaje acordado.
- La CI de la rama y la de `main` están en verde cuando se cierra el plan.
- Ningún agente fuera del reparto ha escrito en `git`.
- No se ha usado reset, rebase, stash ni force push.
