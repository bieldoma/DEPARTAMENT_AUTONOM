# Mocks y ejecución de Vitest

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Qué mockear

- Servicios externos: correo, pagos, APIs de terceros y almacenamiento remoto.
- Red: sustituir `fetch` global o el cliente inyectado; nunca llamar a Internet real en tests.
- Tiempo: usar temporizadores falsos solo cuando la lógica dependa de esperas o reintentos.
- No mockear la función, servicio o consulta bajo prueba; si una dependencia interna impide probar, usar integración real.
- PostgreSQL se prueba contra la base configurada para tests; no sustituir `pg` por un mock salvo indicación expresa de la spec.

## Patrón con `vi`

```js
import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(function () {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('client extern', function () {
  it('T050-tracta un 503 com a error transitori', async function () {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('{"error":"temporal"}', { status: 503 }))

    const result = await fetchExternalStatus()

    expect(result.ok).toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.example.test/status')
  })
})
```

- `vi.fn(async function () { return value })` para funciones inyectadas.
- Definir respuestas válidas e inválidas por test; no compartir un mock mutable entre tests.
- Para `vi.mock`, usar factory con `function` y declarar solo lo necesario.
- Limpiar llamadas y restaurar spies en `afterEach`; no depender de `beforeEach` para deshacer fugas.

## Temporizadores y reintentos

- Llamar `vi.useFakeTimers()` antes de la operación y `vi.useRealTimers()` en el `afterEach`.
- Avanzar con `await vi.advanceTimersByTimeAsync(ms)` para resolver promesas pendientes.
- Si la función usa `AbortSignal.timeout`, simular el fallo de red con un error controlado; no esperar tiempo real.
- Comprobar número de intentos, espera entre intentos y resultado final; evitar bucles infinitos en el test.

## Ejecución y diagnóstico

- Ejecutar toda la suite desde la raíz: `npm run test:backend`.
- Para aislar un archivo durante el desarrollo, usar el comando de Vitest del proyecto sobre la ruta concreta; confirmar después con la suite completa.
- No cerrar procesos a mano ni dejar conexiones abiertas: `pool.end()` solo en el cierre global de tests si el proyecto lo exige.
- Ante un fallo, leer primero el nombre del test, la aserción esperada/recibida y la línea; después reproducir ese test solo.
- Comprobar si el fallo es de datos (limpieza previa), de reloj (zona horaria/fechas), de un mock que no se restauró o de la aplicación.
- No relajar aserciones ni borrar tests para conseguir verde.

## Evidencia para el log

- Incluir comando ejecutado, prefijo de test afectado, resultado resumido y mensaje de error relevante.
- Si el fallo es de producto, indicar archivo y función de aplicación, pasos mínimos y valor esperado frente al obtenido.
- Si el fallo es de entorno (PostgreSQL no disponible, variable ausente), indicarlo como bloqueo y no como bug de aplicación.

## Criterios de calidad

- Los tests no hacen peticiones a servicios externos reales.
- Los mocks se restauran y los temporizadores vuelven al estado real.
- Cada fallo se puede reproducir de forma aislada con la evidencia entregada.
