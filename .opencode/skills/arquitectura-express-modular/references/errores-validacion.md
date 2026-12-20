# Errores y validación

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Error HTTP propio

Define `HttpError` en `src/server/shared/http-error.js`. Lleva estado, código estable, mensaje visible en catalán y `fields` opcional.

```js
export class HttpError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.fields = fields || null;
  }
}
```

- `400 VALIDATION_ERROR` (con `fields` por campo), `404 NOT_FOUND`, `409 CONFLICT`, `401`/`403` para autenticación y autorización.

## Envoltorio async

Express 5 reenvía rechazos, pero el proyecto usa `asyncHandler` para dejar la intención explícita en `src/server/shared/async-handler.js`:

```js
export function asyncHandler(handler) {
  async function wrapped(req, res, next) {
    try {
      await handler(req, res, next);
    } catch (error) {
      next(error);
    }
  }
  return wrapped;
}
```

## Validación en el borde

- Se valida en el `model` con funciones puras que devuelven `{ valid, fields, data }`; nunca lanzan desde el modelo.
- Comprueba tipo (`typeof x === 'string'`), recorta espacios con `trim()`, exige campos obligatorios y valida listas cerradas con un bucle `for`.
- Whitelist: construye `data` solo con los campos permitidos; ignora o rechaza el resto.
- El `service` convierte `valid === false` en `throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields)`.
- Valida también `req.params.id` (entero positivo) y `req.query`; no confíes en tipos de Express.
- Los mensajes al usuario van en catalán; los `code` y nombres de campo en inglés.

```js
export function parseId(raw) {
  const value = Number(raw);
  if (Number.isInteger(value) && value > 0) {
    return value;
  }
  return null;
}
```

## Middleware central de errores

En `app.js`, después de las rutas:

```js
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: 'El recurs no existeix.' },
  });
}

export function errorHandler(error, req, res, next) {
  if (error instanceof HttpError) {
    const body = { code: error.code, message: error.message };
    if (error.fields) {
      body.fields = error.fields;
    }
    res.status(error.status).json({ error: body });
    return;
  }
  console.error('Error no controlat:', error.message);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'S\'ha produït un error inesperat.' },
  });
}
```

- Registra siempre `notFoundHandler` antes de `errorHandler` y ambos al final de `app.js`.
- Nunca devuelvas `error.stack`, SQL ni detalles internos al cliente.
- En tests, un error 500 inesperado debe hacer fallar la aserción con el cuerpo recibido, no ocultarse.

## Errores típicos

- Lanzar strings o `new Error('...')` en el service en vez de `HttpError`.
- Validar en el controller solo unos campos y dejar el resto al SQL; poner mensajes visibles en inglés o español en vez de catalán.
- Duplicar formato de error en varios controllers; capturar errores y responder `200` con `{ ok: false }`.
