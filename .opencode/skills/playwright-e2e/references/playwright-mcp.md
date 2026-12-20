# Playwright MCP (uso exclusivo del tester)

## Alcance

- Solo el rol tester usa Playwright MCP para explorar la interfaz, reproducir un fallo o comprobar manualmente un criterio antes de codificarlo como test.
- El objetivo es verificar la aplicación real en el navegador, no simular respuestas ni modificar el DOM para hacerla pasar.
- El tester no corrige código de aplicación ni cambia datos de producción; si encuentra un defecto, lo reporta con evidencia.

## Antes de navegar

- Confirmar la URL del entorno de pruebas indicada en el plan (normalmente local) y que el servidor responde.
- Usar cuentas de prueba y datos sintéticos; nunca credenciales personales ni de producción.
- Tener claro qué criterio de aceptación y qué prefijo `TXXX-` o `INT-NNN-` se está comprobando.
- Revisar la spec o el log para no repetir pasos ya cubiertos y saber qué resultado se espera.

## Cómo interactuar

- Ir directamente a la URL conocida cuando el destino sea claro; evitar clics innecesarios.
- Reutilizar la pestaña y el estado actual; no abrir sesiones nuevas sin motivo.
- Agrupar acciones predecibles (rellenar campos, pulsar botones) y tomar una instantánea o leer texto solo después de un cambio de página o estado.
- Usar teclado y controles visibles para detectar problemas de accesibilidad; no ejecutar JavaScript arbitrario para saltarse la interfaz.
- Esperar a que la interfaz muestre el estado final en lugar de repetir clics o lecturas inmediatas.
- Ante un error, capturar el texto visible, la URL y, si aplica, errores de consola o red relevantes.
- Si se pidió explorar antes de escribir un test, convertir los pasos confirmados en una prueba `tests/e2e` con localizadores estables.

## Registro obligatorio en el log

Toda verificación con Playwright MCP deja constancia con estos campos:

```markdown
### Verificación MCP · INT-001 · AAAA-MM-DD
- Rol: tester
- URL: http://localhost:5173/tasques
- Criterio: crear una tarea y verla en la lista
- Pasos: 1) abrir /tasques; 2) pulsar "Nova tasca"; 3) rellenar "Títol"; 4) pulsar "Desa"
- Esperado: aviso "Tasca creada" y elemento "Revisar correu" visible
- Observado: aviso "Tasca creada" y elemento visible en la lista
- Evidencia: texto del aviso y de la lista; captura solo si el texto no basta
- Veredicto: PASA
```

- Si el resultado es `FALLA`, añadir paso exacto, esperado frente a observado y evidencia (captura, texto o error de consola).
- Si el entorno impide comprobar el criterio, registrar `BLOQUEADO` con la causa (servidor caído, migración pendiente, credencial ausente).
- No incluir tokens, contraseñas, cookies ni datos personales en el texto del log o en capturas.
- Limpiar los datos sintéticos creados por la verificación; no dejar la aplicación en un estado del que dependan otros tests.

## Límites y traspaso

- Playwright MCP sirve para verificar y explorar; no sustituye la prueba E2E versionada ni la ejecución de `npm run test:e2e`.
- Una verificación MCP favorable no tapa una suite roja en CI.
- Si se detecta un fallo de aplicación, describir el comportamiento y devolver la tarea al implementador; no tocar `src/`.
- Si la verificación confirma el criterio, enlazar el prefijo en el log y, cuando corresponda, dejar la prueba automática en `tests/e2e`.
