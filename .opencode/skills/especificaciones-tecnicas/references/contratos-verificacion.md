# Contratos y verificación

## 1. Contrato de API

Cuando la spec crea o modifica un endpoint, fija al menos: método, ruta, finalidad, entrada validada, respuesta de éxito y respuestas de error.

```markdown
### POST /api/projects
- Entrada: `{ "name": string (1–120), "clientId": number }`.
- Validación: si `name` falta o está vacío → 400; si `clientId` no existe → 404.
- Éxito: 201 `{ "id": number, "name": string, "status": "draft" }`.
- Error de validación: 400 `{ "error": "El nom és obligatori" }` (texto visible en catalán).
```

Reglas:

- La entrada se valida siempre en el backend; la interfaz nunca accede a PostgreSQL directamente.
- Códigos de error coherentes con el resto de la API del proyecto; mensaje visible en catalán, identificador interno en inglés.
- No cambies la forma de una respuesta existente sin decirlo explícitamente en la spec y en "Archivos afectados".
- Si la tarea consume un endpoint existente, enlaza su definición o copia solo el fragmento del contrato que necesita.

## 2. Contrato de eventos WebSocket

Si la tarea emite o escucha eventos en tiempo real:

```markdown
### Evento `project:updated`
- Dirección: servidor → cliente.
- Cuándo: tras actualizar el estado de un proyecto.
- Payload: `{ "projectId": number, "status": string }`.
- Efecto en cliente: actualiza el estado del proyecto en el listado sin recargar.
```

- Un evento, un nombre y un payload fijo; si cambia el payload, se indica.
- Nombra el evento y documenta cuándo se emite y quién lo consume.

## 3. Contrato de base de datos

Cuando la tarea crea o modifica tablas:

```markdown
### Tabla `projects` (migración `00X_projects.sql`)
- `id` serial PRIMARY KEY.
- `name` varchar(120) NOT NULL.
- `client_id` integer NOT NULL REFERENCES `clients`(`id`).
- Índice en `client_id`.
```

- Tipo, nulabilidad, claves y restricciones; índice si se consulta por esa columna.
- Los datos existentes se preservan: si una columna cambia de nombre o tipo, la spec indica la migración.
- La migración es un archivo versionado; no se edita el esquema a mano desde la aplicación.

## 4. De criterio a verificación

Para cada criterio de aceptación decide cómo se comprueba:

| Criterio | Cómo se verifica |
| --- | --- |
| Endpoint responde con forma concreta | Test de backend `T00X-…` contra PostgreSQL |
| Pantalla muestra un estado o error | Test de interfaz o comprobación manual con URL y pasos |
| Regla de validación | Test de backend con entrada inválida |
| Acción sensible requiere aprobación | Test o comprobación de que no se ejecuta sin aprobación |

- Escribe el criterio con datos concretos (número de elementos, estado esperado, texto exacto en catalán).
- Incluye el caso feliz y al menos un caso límite o de error en reglas de negocio importantes.
- No dejes criterios imposibles de observar sin acceso al código interno (evita nombres de funciones privadas).

## Errores típicos

- Describir solo el caso de éxito y olvidar los errores y su código HTTP.
- Cambiar un campo de respuesta sin especificar tipo ni valor por defecto.
- Especificar una tabla sin restricciones ni claves.
- Criterios con "y" que mezclan dos comportamientos distintos.
- Usar textos visibles en inglés o sin indicar que van en catalán.

## Criterios de calidad

- Toda entrada de API tiene regla de validación y respuesta de error.
- Todo evento tiene nombre, dirección, disparador y payload.
- Todo cambio de BD tiene migración y restricciones descritas.
- Cada criterio de aceptación se mapea a un test o a una comprobación manual concreta.
