# Plan de pruebas, matriz y datos

## 1. Niveles de prueba

| Nivel | Qué cubre | Herramienta | Dónde |
| --- | --- | --- | --- |
| Unitario | Reglas de negocio, validaciones y utilidades del backend | Vitest | `tests/` (backend) |
| Integración | Endpoints, servicios, repositorios contra PostgreSQL real | Vitest + PostgreSQL | `tests/` |
| Cliente / E2E | Flujos de interfaz en el navegador, textos visibles en catalán | Playwright (y Playwright MCP solo para el tester) | `tests/e2e/` (p. ej. `tests/e2e/mvp.spec.js`) |
| Regresión | Suite completa backend y cliente antes de cerrar | Scripts de CI (`npm run test:backend`, `npm run test:e2e`) | CI `.github/workflows/ci.yml` |

- Cada tarea de código añade o amplía tests de backend; las tareas de interfaz/E2E las cubre el tester con Playwright.
- No se duplica en unitario lo que ya comprueba una integración real; prioriza el nivel más bajo que da confianza suficiente.
- Los tests de integración usan PostgreSQL real; los mocks se reservan para servicios externos (MCP, terceros).

## 2. Matriz de cobertura

Se construye a partir de los criterios de aceptación de cada tarea/spec y de los requisitos:

```markdown
| Requisito / Criterio | Caso (ID del test) | Nivel | Datos | Resultado esperado | Evidencia |
| --- | --- | --- | --- | --- | --- |
| RF-001 Lanzar encargo válido | `T001-crea-encargo` | Integración backend | Cliente de prueba + payload válido | 201 + fila en `projects` | log tester 001 |
| RF-001 Rechaza nombre vacío | `T001-encargo-nombre-vacio` | Integración backend | Payload con `name: ""` | 400, mensaje en catalán, sin filas nuevas | log tester 001 |
| RF-002 Ver pendientes de aprobación | `INT-006` | E2E cliente | Datos E2E sembrados | Listado muestra la acción pendiente | log tester 002 |
```

Reglas:

- Una fila por criterio comprobable; si un caso cubre varios criterios, repítelo en cada uno.
- IDs con prefijo `TXXX-` o `INT-NNN-`; el ID del test coincide con el nombre del caso en código.
- "Datos" indica de dónde salen y si se preparan en el test o en un fixture compartido.
- "Evidencia" apunta al log (con número de intento) o al resultado de CI.

## 3. Datos de prueba desde PostgreSQL

1. **Base de datos dedicada a tests** (configurada en el entorno de test/CI), nunca la base de desarrollo con datos reales.
2. **Cada test prepara sus propios datos** (INSERT explícito o fixture propio) con nombres únicos (sufijo por test) para evitar colisiones.
3. **Limpieza garantizada:** `TRUNCATE` de las tablas implicadas o rollback de transacción en `beforeEach`/`afterEach` (o equivalente en Vitest); el orden de ejecución no debe afectar al resultado.
4. **Datos mínimos y legibles:** un cliente, dos proyectos, un agente…; los estados límite (vacío, inválido, duplicado) se construyen explícitamente.
5. **No usar datos de producción** ni secretos reales; los identificadores externos se simulan con valores falsos.
6. **Secuencias y estados:** si el esquema usa `serial` o estados con transición, el test parte del estado previo correcto para probar la transición.
7. Los tests que tocan archivos generados no deben ensuciar `storage/projects/` real; usa rutas temporales o limpia lo creado.

## 4. Buen test

- **Independiente:** puede ejecutarse solo y en cualquier orden.
- **Determinista:** sin esperas fijas arbitrarias ni dependencia de la hora; en Playwright esperas automáticas por elemento/estado.
- **Legible:** nombre descriptivo del comportamiento; un test, una aserción principal (o grupo coherente).
- **Rápido:** datos mínimos; sin dormir el proceso.
- **Reproducible:** el fallo indica qué comando ejecutar y qué datos había.

## Errores típicos

- Tests que dependen del orden global o de datos dejados por otro test.
- Usar la BD de desarrollo para probar.
- Un único test gigante que cubre todo el flujo y no dice qué falló.
- Casos solo felices y sin errores/validaciones.
- Matriz con criterios copiados del plan pero sin caso real que los cubra.

## Criterios de calidad

- Toda spec con lógica tiene casos felices y de error.
- Cada test es independiente y repetible en local y en CI.
- La matriz enlaza requisito, caso, nivel, datos y evidencia.
- Los datos se crean desde PostgreSQL en el propio test o en fixtures limpias.
