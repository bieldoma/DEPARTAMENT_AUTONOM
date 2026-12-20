# Errores seguros, cabeceras y dependencias

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Errores y respuestas visibles

- Usar códigos coherentes: `400` validación, `401` sin autenticación, `403` sin permiso, `404` inexistente o no revelable, `409` conflicto, `429` límite y `500` fallo inesperado.
- Los mensajes visibles van en catalán, explican qué puede hacer el usuario y no incluyen stack, SQL, rutas, nombres de tablas ni detalles del proveedor.
- Express 5 captura rechazos de funciones `async`; centralizar la respuesta en un middleware de error con cuatro parámetros.
- No reenviar `error.message` de excepciones desconocidas. Solo mensajes controlados creados por el propio servidor pueden mostrarse.
- Guardar el detalle técnico en el log del servidor con id de petición y sin secretos; devolver el id para correlacionar.

```js
app.use(function (error, req, res, _next) {
  const requestId = req.id
  console.error('request_error', requestId, error)
  res.status(500).json({
    error: 'No s\'ha pogut completar la petició.',
    requestId: requestId
  })
})
```

- Los errores de WebSocket envían un evento de error genérico y cierran con código adecuado; no envían `error.stack` ni detalles internos.
- Un 404 de recurso ajeno no debe confirmar que existe (usar 404 o 403 según la spec y el riesgo de enumeración).
- En producción, el log puede incluir stack, pero nunca cuerpos completos con contraseñas/tokens ni cabeceras sensibles.

## CORS, cabeceras y límites

- CORS: permitir solo orígenes de una lista configurada por entorno; nunca `origin: '*'` si hay cookies o credenciales. Limitar métodos y cabeceras permitidos.
- Validar el origen también en operaciones sensibles; CORS es una protección del navegador, no autenticación.
- CSP estricta en producción, por ejemplo `default-src 'self'` y `frame-ancestors 'none'`, ajustando `connect-src` para la API y WebSocket. Evitar `unsafe-inline` si se puede usar nonce/hash.
- Añadir `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` (o más estricta), `X-Frame-Options`/`frame-ancestors` y HSTS en HTTPS.
- Limitar el tamaño del cuerpo JSON (`express.json({ limit: '100kb' })` o el valor de la spec) y de subidas; responder 413 con mensaje catalán.
- Aplicar rate limiting a login, registro, recuperación, escrituras y conexiones/mensajes WebSocket; devolver `429` con mensaje claro.
- Cookies de sesión: `HttpOnly`, `Secure` en producción y `SameSite=Lax` o `Strict`; si se usa sesión por cookie, exigir token CSRF y comprobar origen en métodos que modifican estado.
- En producción servir sobre HTTPS y no exponer `X-Powered-By`; revisar que el proxy de confianza esté configurado explícitamente.

## Dependencias y cadena de suministro

- No añadir un paquete para una utilidad que se resuelve con Node o el código existente; justificar cualquier dependencia nueva en la revisión.
- Mantener el lockfile versionado y usar `npm ci` en CI para instalaciones reproducibles.
- Ejecutar `npm audit --omit=dev` y revisar también avisos de dependencias de desarrollo que afecten al build; documentar el resultado en la tarea.
- Ante una vulnerabilidad, actualizar o mitigar; no ignorar el aviso ni fijar una versión vulnerable sin explicación aprobada.
- Revisar scripts `postinstall`/`preinstall` de paquetes nuevos y evitar instalar desde fuentes no oficiales.
- No cargar código remoto en tiempo de ejecución, no usar `eval`, no deserializar objetos ejecutables desde la red.

## Permisos y mínimo privilegio

- La aplicación usa un rol PostgreSQL sin privilegios de superusuario; las migraciones pueden usar otro rol o permisos acotados.
- El proceso corre con un usuario no root en contenedores/servidores y solo escribe en los directorios que necesita.
- Las variables de entorno y ficheros de secretos no son legibles por usuarios sin permiso; no se copian al frontend ni a logs.
- Exponer solo los puertos necesarios; WebSocket y API comparten controles de autenticación y rate limiting.
- Revisar que las pruebas no usen credenciales de producción ni se conecten a servicios reales externos.

## Errores típicos

- Devolver `error.stack` o mensajes de PostgreSQL directamente al navegador.
- Configurar CORS con reflejo de cualquier `Origin` y `credentials: true`.
- Desactivar CSP o usar `unsafe-eval` en producción por comodidad.
- Dejar el límite de JSON por defecto sin controlar tamaños grandes.
- Ejecutar `npm audit fix` sin revisar cambios ni ejecutar tests/CI después.
- Guardar una clave en `opencode.jsonc`, en un test o en una captura de log.

## Checklist de entrega

- [ ] Middleware de error central devuelve mensajes catalanes sin detalles internos.
- [ ] CORS, CSP, cabeceras de seguridad, límites de cuerpo y rate limiting están configurados donde corresponde.
- [ ] Cookies y CSRF cumplen la spec; HTTPS/HSTS previsto en producción.
- [ ] `npm audit --omit=dev` revisado y dependencias nuevas justificadas.
- [ ] Permisos de base de datos y proceso son mínimos; no hay secretos filtrados.
