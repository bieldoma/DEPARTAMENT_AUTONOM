# Estructura de tests backend

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Ubicación y nombres

- Todo test de backend vive en `tests/backend/`.
- Un archivo por módulo o flujo: `tests/backend/tasks.test.js`, `tests/backend/http/tasks.test.js` o el subdirectorio que ya use la tarea; mantener la convención existente.
- Usar `describe` para el módulo o endpoint e `it` para la conducta.
- El título de `it` empieza por `TXXX-` (tarea) o `INT-NNN-` (integración); el resto describe la conducta en presente.
- No crear helpers fuera de `tests/` ni tocar código de aplicación; si existe un helper de test, reutilizarlo.
- Imports ESM; utilidades de Node con prefijo `node:`.
- Callbacks con `function`, sin flecha; bucles `for` y funciones declaradas.

## Esqueleto mínimo

```js
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { pool } from '../../src/server/db.js'

describe('tasques', function () {
  const createdIds = []

  beforeEach(function () {
    createdIds.length = 0
  })

  afterEach(async function () {
    for (const id of createdIds) {
      await pool.query('DELETE FROM tasks WHERE id = $1', [id])
    }
  })

  it('T042-crea una tasca vàlida', async function () {
    const result = await pool.query(
      'INSERT INTO tasks (title) VALUES ($1) RETURNING id',
      ['Revisar correu']
    )
    const id = result.rows[0].id
    createdIds.push(id)

    expect(id).toBeTypeOf('number')
  })
})
```

Adaptar tabla, columnas y conexión a las del proyecto; el ejemplo muestra el patrón, no nombres reales.

## Datos y aislamiento en PostgreSQL

- Preparar solo las filas necesarias dentro del test o en su `beforeEach`.
- Registrar cada id creado y borrar en `afterEach`; la limpieza se ejecuta aunque falle una aserción.
- No usar `TRUNCATE` sobre tablas compartidas si hay archivos en paralelo; borrar solo lo propio.
- Generar valores únicos para campos únicos (por ejemplo, con `randomUUID` de `node:crypto`) en lugar de confiar en datos fijos.
- No depender de ids autoincrementales concretos ni del orden de ejecución.
- Cerrar conexiones o transacciones abiertas; si se abre un cliente con `pool.connect()`, liberarlo en `finally`.
- Si se prueba un error, comprobar también que no quedaron filas inesperadas.

## Aserciones claras

- Afirmar valor y estado: `expect(response.status).toBe(400)`, `expect(result.rows[0].title).toBe(...)`.
- Usar `toEqual` para objetos completos y `toMatchObject` solo cuando se ignore parte explícita.
- Un test, una conducta; si hay varias aserciones, deben describir el mismo resultado.
- No usar snapshots para APIs ni para mensajes largos; comprobar campos y el texto catalán visible.
- Comprobar errores con `await expect(...).rejects.toThrow(...)` o con la respuesta HTTP, no con `try/catch` vacío.

## Criterios de calidad

- El archivo se entiende como especificación ejecutable de la tarea.
- El test falla si se elimina la validación o el efecto que protege.
- La limpieza se ejecuta siempre y no deja basura entre ejecuciones.
- Los tests se pueden ejecutar solos o en la suite completa con el mismo resultado.
