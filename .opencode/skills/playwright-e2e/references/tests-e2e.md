# Tests E2E en tests/e2e

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

## Estructura y nombres

- Los archivos viven en `tests/e2e/`, agrupados por flujo: `tasks.spec.js`, `auth.spec.js` o el subdirectorio que ya use el proyecto.
- Importar desde `@playwright/test`: `import { expect, test } from '@playwright/test'`.
- Usar `test.describe('...', function () { ... })` y `test('TXXX-...', async function ({ page }) { ... })`.
- El prefijo `TXXX-` identifica la tarea e `INT-NNN-` una integración; va al inicio del título de `test`.
- Un test representa un recorrido de usuario verificable de principio a fin.
- No crear configuración paralela; usar `playwright.config` del proyecto y sus proyectos/fixtures.

## Patrón de prueba

```js
import { expect, test } from '@playwright/test'

test.describe('T042-tasques', function () {
  test('T042-crea una tasca i la mostra a la llista', async function ({ page }) {
    await page.goto('/tasques')
    await page.getByRole('link', { name: 'Nova tasca' }).click()
    await page.getByLabel('Títol').fill('Revisar correu')
    await page.getByRole('button', { name: 'Desa' }).click()

    await expect(page.getByRole('status')).toContainText('Tasca creada')
    await expect(
      page.getByRole('listitem').filter({ hasText: 'Revisar correu' })
    ).toBeVisible()
  })
})
```

Los nombres visibles son ilustrativos en catalán: adaptarlos a los de la interfaz real sin cambiar su idioma.

## Localizadores estables

- Preferir `getByRole` con nombre accesible, `getByLabel` para campos y `getByText` para contenido visible único.
- Para listas repetidas, acotar con `getByRole('listitem').filter({ hasText: valorÚnico })`.
- Evitar `locator('div > button.primary')`, XPath, `nth-child` y textos que cambian por fecha o formato.
- Usar `getByTestId` solo si el proyecto ya lo define y el elemento no tiene semántica accesible estable.
- No añadir atributos a la aplicación desde el tester para facilitar el test.
- Verificar mensajes de error por su rol (`alert`) y su texto catalán comprensible.

## Esperas y aserciones

- Playwright ya espera acciones y aserciones web-first; no añadir pausas fijas.
- Preferir `await expect(localizador).toBeVisible()`, `toHaveText(...)`, `toContainText(...)` y `await expect(page).toHaveURL(...)`.
- Para un cambio tras petición lenta, afirmar el estado final visible; no inspeccionar variables internas.
- Si se necesita esperar una respuesta concreta, preparar `waitForResponse` antes de la acción y con una condición específica; no usar tiempo como sustituto.
- No usar `page.waitForTimeout`, `setTimeout` ni bucles con espera manual.
- Comprobar el estado de error/carga previsto por la spec, no solo el camino feliz.

## Autenticación y estado

- Usar el setup de autenticación del proyecto (`storageState` o proyecto de setup) y cuentas de prueba de variables de entorno, nunca cuentas personales.
- Mantener los archivos de sesión fuera de git y limpiar cookies/almacenamiento cuando el test lo requiera.
- Cada test parte de un estado conocido; no reutilizar el navegador ni el estado de otro test.
- Para flujos de sesión, cubrir también cierre de sesión o expiración si está en la aceptación.

## Datos y limpieza

- Crear datos únicos por test, por ejemplo `'T042-' + randomUUID()` con `import { randomUUID } from 'node:crypto'`.
- Limpiar lo creado con la vía que ofrezca el proyecto (API de test, fixture o interfaz) en un `afterEach`, incluso si el test falla.
- No borrar datos semilla compartidos ni modificar masivamente registros existentes.
- Ser consciente de zonas horarias y orden de datos; usar los datos creados por el propio test.

## Ejecución y diagnóstico

- Ejecutar `npm run test:e2e` desde la raíz. Para aislar un test durante el desarrollo, usar el filtro del comando de Playwright del proyecto y volver a ejecutar la suite completa.
- Ante un fallo, leer nombre del test, paso y diff de la aserción; abrir traza, captura o video si el proyecto los genera.
- Distinguir fallo de prueba (localizador/espera/dato), de aplicación (comportamiento incorrecto) o de entorno (servidor no disponible).
- Reportar fallos de aplicación con URL, pasos mínimos, resultado esperado y observado; no editar `src/`.
- La evidencia final incluye comando, prefijo/título del test y resultado.

## Criterios de calidad

- Los localizadores reflejan la semántica y el texto catalán de la interfaz.
- Los tests pasan solos, en paralelo y en CI sin esperas arbitrarias.
- La limpieza no deja datos ni sesiones que afecten otras ejecuciones.
- Los prefijos `TXXX-` e `INT-NNN-` son correctos y trazables a la spec.
