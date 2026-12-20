# Ramas, commits y push

## 1. Crear la rama del plan (implementador)

1. Comprueba estado y rama actual antes de tocar nada:
   ```bash
   git status --short
   git branch --show-current
   ```
2. Si hay cambios sin commitear que no son tuyos, detente y avisa; no uses `stash` ni `reset`.
3. Si es la primera tarea del plan, parte de `main` actualizado y crea la rama:
   ```bash
   git switch main
   git switch -c plan/NNN-nombre
   ```
4. Si la rama ya existe (tareas siguientes o continuación), cambia a ella:
   ```bash
   git switch plan/NNN-nombre
   ```
5. El nombre debe coincidir exactamente con la carpeta del plan: `docs/planes/NNN-nombre/` → `plan/NNN-nombre`.
6. No se crean ramas por tarea; todas las tareas del plan commitean en la misma rama.

## 2. Preparar el commit

1. Revisa qué has cambiado: `git status --short` y `git diff`.
2. Añade solo los archivos de tu tarea, por ruta explícita — evita `git add -A`/`git add .` para no colar archivos ajenos:
   ```bash
   git add src/server/modules/projects/service.js tests/projects.test.js
   ```
3. Antes de commitear, confirma que no entran `.env`, secretos, `node_modules/`, `dist/` ni `storage/projects/`.
4. Los archivos de log de tu rol y la documentación de cierre se commitean si forman parte de la entrega de la tarea; no dejes cambios de otras tareas mezclados.

## 3. Formato de commit (conventional commits en español)

```text
<tipo>(<alcance>): <descripción>

<cuerpo opcional: qué y por qué, en español>
```

- **Tipos:** `feat` (funcionalidad), `fix` (corrección), `test` (pruebas), `docs` (documentación/logs), `refactor`, `perf`, `style`, `ci`, `chore`.
- **Alcance:** módulo o zona en inglés y minúsculas: `projects`, `clients`, `office`, `auth`, `backend`, `client`, `game`, `ci`.
- **Descripción:** en español, imperativa, minúscula inicial, sin punto final, ≤ 72 caracteres.
- **Cuerpo:** solo si hace falta explicar el porqué o el alcance; una línea en blanco entre asunto y cuerpo.

| Bien | Mal |
| --- | --- |
| `feat(projects): añadir listado de proyectos por estado` | `cambios` |
| `fix(client): mostrar error en catalán al fallar el encargo` | `fix bug` |
| `test(backend): cubrir validación de T003 en projects` | `feat: añadido el endpoint, el store, la vista y los tests` |
| `docs(plan-006): registrar log del implementador de T001` | `docs: log` |

- Un commit por cambio lógico: si mezclas backend y frontend de la misma tarea, al menos sepáralos por alcance cuando sea posible.
- Commits pequeños y frecuentes en la rama del plan; no hace falta un commit por archivo.

## 4. Push (implementador)

1. Primer push de la rama:
   ```bash
   git push -u origin plan/NNN-nombre
   ```
2. Push de tareas siguientes:
   ```bash
   git push
   ```
3. Verifica que el remoto de la rama coincide con la rama del plan y que el push se ha completado.
4. No uses `--force` ni reescribas la rama publicada.

## Errores típicos

- Empezar a commitear en `main` por no crear la rama al inicio del plan.
- Mezclar en un commit archivos de dos tareas o configuraciones locales.
- Commitear `.env` o claves de API.
- Usar `git stash`/`git reset` para "limpiar" y perder trabajo.
- Mensajes en inglés, sin tipo o genéricos ("arreglos", "subida").
- Hacer push de la rama del plan a `main`.

## Criterios de calidad

- Rama `plan/NNN-nombre` creada desde `main` y activa durante todo el plan.
- Cada commit tiene tipo, alcance y descripción en español que se entiende sin abrir el diff.
- Solo se commitean archivos de la tarea y ninguno sensible.
- El push deja la rama del plan en `origin` sin reescribir historial.
