# Validación de entradas, SQL seguro y secretos

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Validar en la frontera

- Validar en el controlador o en la función de validación del módulo antes de llamar al servicio; no esperar a PostgreSQL para descubrir datos inválidos.
- Comprobar tipo, longitud, rango, formato y pertenencia a lista permitida. Normalizar con `trim()` solo después de comprobar que el valor es cadena.
- Rechazar con `400` y mensaje concreto en catalán; no devolver el valor recibido ni detalles del esquema.
- No confiar en `typeof` aislado para objetos/arrays: comprobar `Array.isArray(...)` y propiedades esperadas.
- Para IDs de ruta/query, convertir y validar entero positivo antes de consultar; no usar un id inválido en SQL.
- Limitar tamaño de arrays, paginación (`limit`/`offset`) y texto libre; aplicar límites también a ficheros y mensajes WS.
- No asignar el cuerpo entero al modelo (`INSERT` con todos los campos del body); elegir campo a campo.

Ejemplo de alta con validación y consulta parametrizada:

```js
app.post('/api/tasks', async function (req, res) {
  let title = ''
  if (typeof req.body.title === 'string') {
    title = req.body.title.trim()
  }
  if (title.length < 1 || title.length > 120) {
    return res.status(400).json({
      error: 'El títol ha de tenir entre 1 i 120 caràcters.'
    })
  }

  const result = await pool.query(
    'INSERT INTO tasks (title, user_id) VALUES ($1, $2) RETURNING id, title',
    [title, req.session.userId]
  )
  return res.status(201).json(result.rows[0])
})
```

- El usuario propietario sale de la sesión autenticada, nunca de `req.body.userId`.
- Express 5 reenvía al middleware de errores las promesas rechazadas; no vaciar `catch` ni ocultar el fallo.

## Consultas parametrizadas

- Valores siempre en el array de parámetros: `WHERE id = $1 AND user_id = $2`.
- Nunca interpolar `req.params`, `req.query`, `req.body` ni cabeceras en la cadena SQL.
- Para `ORDER BY` o columna seleccionable, definir una lista blanca y un valor por defecto:

```js
const SORT_COLUMNS = new Set(['created_at', 'title'])

function getSortColumn(value) {
  if (SORT_COLUMNS.has(value)) {
    return value
  }
  return 'created_at'
}
```

- El nombre de columna validado por lista blanca puede ir en la consulta; el `LIMIT` y `OFFSET` siguen como parámetros numéricos.
- En `UPDATE`/`DELETE`, incluir siempre la condición de propiedad o rol; comprobar `rowCount` para responder 404/403 sin filtrar si el recurso existe.
- Ejecutar migraciones con un usuario distinto o permisos acotados si el proyecto lo separa; la aplicación no debe conectarse como superusuario.

## Autorización y sesgos de confianza

- Rutas de administración comprueban rol en servidor; ocultar el botón no autoriza.
- No confiar en cabeceras `X-User-Id`, `X-Forwarded-*` ni `Origin` sin middleware/proxy configurado que las controle.
- Mensajes WebSocket se validan y autorizan igual que HTTP: el canal autenticado no exime de comprobar sala/recurso y payload.
- Si se sirven ficheros, usar rutas confinadas al directorio permitido y evitar concatenar nombres del usuario.
- Redirigir solo a URLs internas permitidas; validar parámetros de retorno para evitar redirecciones abiertas.

## Secretos y configuración

- Leer secretos de `process.env` al arrancar y fallar claramente si falta una variable obligatoria; no arrancar con valores por defecto inseguros.
- `.env` debe estar en `.gitignore`; `.env.example` contiene solo nombres y valores de ejemplo no reales.
- Prohibido incluir claves, contraseñas o tokens en código fuente, tests, capturas, logs, historial de git, `opencode.jsonc` o variables `VITE_*`.
- No registrar `req.body`, cookies, cabeceras `authorization` ni cadenas de conexión completas. Si aparece un secreto en un log o error, redactarlo.
- Si un secreto se ha filtrado, retirarlo del código, rotarlo y documentar la incidencia sin copiar el valor real.
- En producción usar gestor de secretos o variables inyectadas por el entorno; no ficheros legibles por todos los usuarios.

## Pruebas de seguridad recomendadas

- Entrada vacía, demasiado larga, tipo incorrecto, array donde se espera texto y campo desconocido.
- Intento de inyección SQL en filtros y ordenación; comprobar que no altera la consulta y devuelve 400.
- Acceso sin sesión (`401`), con sesión de otro usuario (`403` o `404` según spec) y con rol insuficiente.
- Respuesta 500 que no contiene stack, SQL ni ruta absoluta; logs internos con id de petición.
- Búsqueda de tokens en respuestas y registros; nunca en tests con secretos reales.

## Checklist de entrega

- [ ] Cada campo de entrada tiene validación explícita y mensaje catalán.
- [ ] No hay interpolación de valores en SQL ni permisos tomados del cliente.
- [ ] Los errores no filtran información interna y los logs no contienen secretos.
- [ ] `.env` no está versionado y no hay claves en código, frontend ni configuración del agente.
- [ ] Los tests cubren al menos un caso inválido y uno no autorizado por flujo.
