# APIs externas y webhooks

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Llamada saliente con `fetch`

- Leer URL base y credenciales de `process.env` al arrancar; validar que la URL es `https:` en producción.
- Construir rutas con segmentos codificados (`encodeURIComponent`) y parámetros con `URLSearchParams`; no aceptar una URL completa del usuario.
- Enviar siempre `AbortSignal.timeout(ms)`; sin timeout, un proveedor lento agota conexiones y bloquea al usuario.
- Comprobar `response.ok`, `content-type` y la forma de los campos antes de devolver el dato al servicio.

```js
async function sendToCrm(payload) {
  const response = await fetch(process.env.CRM_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + process.env.CRM_TOKEN },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(5000)
  })
  if (!response.ok) {
    const error = new Error('CRM_HTTP_' + response.status)
    error.status = response.status
    throw error
  }
  const type = response.headers.get('content-type')
  if (type === null || type.includes('application/json') === false) throw new Error('CRM_INVALID_CONTENT_TYPE')
  const data = await response.json()
  if (typeof data.id !== 'string' || data.id.length === 0) throw new Error('CRM_INVALID_RESPONSE')
  return data.id
}
```

- Un `AbortError` o fallo de red es transitorio; 400/401/403/404/422 son permanentes.
- No devolver el mensaje crudo del proveedor: mapear a un error catalán y registrar solo metadatos saneados.
- Si la acción la inicia el usuario, no mantener su respuesta HTTP abierta esperando al proveedor; persistir la intención para segundo plano.

## Webhook entrante: cuerpo crudo y firma

- Registrar la ruta con `express.raw({ type: 'application/json', limit: '1mb' })` antes del `express.json()` global, o capturar `rawBody` en `verify`; firmar sobre los bytes recibidos, no sobre JSON reconstruido.
- Verificar HMAC con `crypto.timingSafeEqual`; si las longitudes difieren, rechazar sin lanzar excepción.
- Si el proveedor firma timestamp + cuerpo, comprobar la ventana temporal (por ejemplo 5 minutos) contra replay.
- Firma ausente o inválida: `401`; JSON o campos inválidos: `400`; en ambos casos sin insertar nada.

```js
import crypto from 'node:crypto'
function verifySignature(rawBody, signature, secret) {
  if (typeof signature !== 'string' || typeof secret !== 'string' || secret.length === 0) return false
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest()
  const received = Buffer.from(signature, 'hex')
  if (received.length !== expected.length) return false
  return crypto.timingSafeEqual(received, expected)
}
```

## Persistir, deduplicar y responder

```js
app.post('/webhooks/crm', express.raw({ type: 'application/json', limit: '1mb' }), async function (req, res) {
  const valid = verifySignature(req.body, req.get('x-crm-signature'), process.env.CRM_WEBHOOK_SECRET)
  if (!valid) return res.status(401).json({ error: 'Signatura no vàlida.' })
  let event
  try {
    event = JSON.parse(req.body.toString('utf8'))
  } catch {
    return res.status(400).json({ error: 'Esdeveniment no vàlid.' })
  }
  if (typeof event.id !== 'string' || event.id.length < 1 || event.id.length > 128) {
    return res.status(400).json({ error: 'Esdeveniment no vàlid.' })
  }
  const inserted = await pool.query(
    'INSERT INTO webhook_events (provider, event_id, payload) VALUES ($1, $2, $3) ON CONFLICT (provider, event_id) DO NOTHING RETURNING id',
    ['crm', event.id, req.body.toString('utf8')]
  )
  if (inserted.rowCount === 0) return res.status(200).json({ received: true })
  return res.status(202).json({ received: true })
})
```

- El ejemplo es HMAC SHA-256 hexadecimal; adaptar cabecera, algoritmo y formato al contrato del proveedor.
- La restricción única `(provider, event_id)` garantiza la deduplicación; un reenvío responde 200 sin nuevo trabajo.
- Insertar evento y, si aplica, job de outbox en la misma transacción; responder `202` solo tras confirmar la escritura.
- No ejecutar lógica de negocio ni llamadas lentas en la ruta: el worker recoge el evento pendiente.
- Minimizar el payload almacenado a lo necesario, protegerlo según su sensibilidad y definir retención.
- Validar tipo de evento y tamaño del cuerpo; rechazar eventos no soportados sin crear trabajo inválido.

## Pruebas con mocks

- Simular `fetch` con `vi.spyOn(globalThis, 'fetch')` y respuestas `Response`; restaurar en `afterEach`.
- Probar éxito, 400/401 permanente, 429/503 transitorio, timeout, tipo de contenido incorrecto y JSON sin campos esperados.
- Firmar con un secreto ficticio del entorno de test; no usar secretos reales ni llamar a Internet.
- En webhooks, enviar cuerpo crudo firmado: firma inválida da `401` y dos envíos del mismo id dejan un solo registro.
- Prefijar los tests con `TXXX-` o `INT-NNN-` según corresponda.
