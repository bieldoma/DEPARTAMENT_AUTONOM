# Reintentos, idempotencia y procesamiento asíncrono

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Política de reintentos

- Reintentar solo fallos transitorios: error de red, timeout, `408`, `429`, `500`, `502`, `503`, `504`.
- No reintentar `400`, `401`, `403`, `404`, `409` ni `422`; suelen indicar un error de contrato que empeora al repetir.
- Reintentar solo operaciones idempotentes o con clave de idempotencia estable; nunca repetir un cobro o creación sin esa garantía.
- Fijar un máximo de intentos por trabajo (por ejemplo 5) y un retardo máximo; el valor concreto va en la spec o configuración.
- Backoff exponencial con jitter para evitar tormentas; respetar `Retry-After` si es mayor que el retardo calculado.
- Guardar el número de intento, última fecha, próxima ejecución y último error saneado; no registrar el cuerpo con secretos.
- Agotados los intentos, marcar el trabajo como fallido/dead-letter y alertar o dejar visible para reintento manual si la spec lo prevé.

## Cálculo de espera y bucle

```js
function sleep(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms)
  })
}

async function runWithRetry(operation, maxAttempts, isRetryable) {
  let lastError = null
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation(attempt)
    } catch (error) {
      lastError = error
      if (!isRetryable(error) || attempt === maxAttempts) {
        throw error
      }
      const base = Math.min(500 * 2 ** attempt, 8000)
      const jitter = Math.floor(Math.random() * 250)
      await sleep(base + jitter)
    }
  }
  throw lastError
}
```

- Este bucle sirve dentro de un worker o proceso en segundo plano, no dentro del manejador del webhook ni de la petición principal.
- Usar `vi.useFakeTimers()` y `advanceTimersByTimeAsync()` en tests para no esperar tiempos reales.
- Calcular el retardo con tope y añadir jitter; no reintentar en un bucle cerrado sin espera.

## Idempotencia

- Salida: generar una clave por acción lógica, guardarla antes de llamar y reutilizar exactamente la misma en todos los reintentos; no generarla de nuevo en cada intento.
- Enviar la clave con el mecanismo que documente el proveedor (`Idempotency-Key` u otro) y persistir la respuesta/ID externo para no repetir el efecto.
- Si el proveedor no admite clave de idempotencia, modelar la operación con una clave natural única en base de datos o registrar el resultado antes de confirmar al usuario.
- Entrada: crear restricción única `(provider, event_id)` y usar `INSERT ... ON CONFLICT DO NOTHING`; un duplicado responde 2xx sin crear otro trabajo ni repetir efectos.
- La comprobación de duplicado y el registro del evento deben ser atómicos; no hacer "SELECT y luego INSERT" sin restricción única.
- Para pagos/correos, registrar en el outbox la intención y su clave única; el worker actualiza el estado solo para trabajos `pending`.

## Outbox y worker

- El manejador HTTP valida, verifica y persiste evento y trabajo pendiente en la misma transacción; luego responde `202`.
- Un worker selecciona trabajos vencidos con bloqueo seguro, por ejemplo `SELECT ... WHERE status = 'pending' AND next_attempt_at <= now() ORDER BY id LIMIT 10 FOR UPDATE SKIP LOCKED`, los marca `processing` con fecha de arrendamiento y confirma.
- Si el worker cae, un arrendamiento vencido vuelve a `pending`; si termina, marca `done` o programa el siguiente intento guardando `attempts` y `next_attempt_at`.
- Mantener transacciones cortas: no retener el bloqueo de la fila mientras se llama al servicio externo.
- Estados mínimos: `pending`, `processing`, `done`, `failed` (con `dead_letter` o flag si se distingue). Registrar timestamps y error saneado.
- Las tareas programadas reutilizan el mismo patrón de bloqueo y timeout; evitar que dos instancias procesen el mismo job.
- Añadir correlación por id de evento/trabajo en logs y métricas para diagnosticar sin exponer datos sensibles.

## Pruebas de resiliencia

- `503` y `429` se reintentan hasta éxito; `400`/`401` fallan al primer intento.
- Se comprueba el máximo de intentos, el estado final `failed` y que no se supera el retardo máximo.
- Un timeout se clasifica como transitorio y se registra una sola entrada de error saneada.
- Dos entregas del mismo webhook generan un único evento y un único trabajo.
- Un fallo del worker a mitad de proceso no duplica el efecto al reintentarse.
- Los tests usan mocks de `fetch`, temporizadores falsos y prefijos `TXXX-`/`INT-NNN-`; no consumen servicios reales.

## Errores típicos

- Reintentar en el manejador del webhook antes de responder, manteniendo la conexión abierta.
- Esperar con `setTimeout` real en tests o sin backoff en producción.
- Generar una clave de idempotencia nueva en cada intento de un mismo pago.
- Usar `SELECT` para deduplicar sin restricción única y sufrir carreras con entregas simultáneas.
- Mantener la transacción abierta durante la llamada HTTP o bloquear filas de más.
- No distinguir error permanente de transitorio y mandar llamadas inválidas a dead-letter tras cinco intentos.

## Checklist de entrega

- [ ] Política de reintentos documentada y aplicada solo a errores transitorios.
- [ ] Backoff con jitter, máximo de intentos y respeto de `Retry-After`.
- [ ] Claves de idempotencia estables en salida y restricción única en entrada.
- [ ] Webhook responde rápido y el trabajo se procesa en outbox/worker con bloqueo.
- [ ] Estados, intentos y errores saneados quedan registrados para diagnóstico.
