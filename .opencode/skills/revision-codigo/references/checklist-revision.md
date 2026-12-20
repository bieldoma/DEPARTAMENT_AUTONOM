# Checklist de revisión

## 1. Alcance y contrato

- [ ] El diff corresponde a la tarea `TXXX-` y a su spec; no incluye cambios de otras tareas ni archivos ajenos.
- [ ] Cada criterio de aceptación tiene implementación y comprobación verificable.
- [ ] No hay rutas, campos, eventos, botones ni funcionalidades extra no aprobadas.
- [ ] Los contratos de API, eventos WebSocket, esquema y textos visibles coinciden con la spec.
- [ ] La documentación o el log exigidos por la tarea están actualizados; no se exige nada que la spec no pida.

## 2. Reglas JavaScript (`codigo-biel`)

- [ ] `package.json` mantiene `"type": "module"`; no se introduce TypeScript.
- [ ] Imports ESM; los módulos de Node usan prefijo `node:`.
- [ ] Sin funciones flecha, spread (`...`), `forEach`, `.find` ni operadores ternarios (`cond ? a : b`, también en plantillas Vue); callbacks con `function`, recorridos con bucles `for` y condicionales con `if/else`.
- [ ] Identificadores en inglés, comentarios en español, sin comentarios que expliquen obviedades.
- [ ] Buscar restos prohibidos en el código tocado:

```bash
rg -n "=>|\.forEach\(|\.find\(|\.\.\." src tests
rg -n "\?[^.?]|\?\s*$" src tests
```

Cada coincidencia debe inspeccionarse: un uso real en JavaScript o plantilla Vue es bloqueante (los `?.` y `??` no son ternarios); texto o comentario legítimo se descarta con explicación.

## 3. Backend y datos

- [ ] Toda entrada externa (body, query, params, cabeceras, mensajes WS) se valida con tipo, longitud, rango o valores permitidos.
- [ ] Las consultas usan parámetros `$1`, `$2`; no se concatenan valores; identificadores dinámicos salen de una lista permitida.
- [ ] Autenticación y autorización comprueban propiedad/recurso en cada ruta o evento, no solo en el cliente.
- [ ] Transacciones y liberación de clientes son correctas ante éxito y error; no quedan conexiones abiertas.
- [ ] Códigos HTTP/WS son adecuados; los errores visibles están en catalán y los 500 no exponen stack, SQL ni rutas.
- [ ] Secretos solo en entorno; no aparecen en código, respuestas, logs, `.env` versionado ni `opencode.jsonc`.
- [ ] Rate limiting, CORS por lista permitida y cabeceras de seguridad (CSP incluida) están donde corresponda.

## 4. Frontend y accesibilidad

- [ ] Vue 3 con Composition API y JavaScript, sin patrones prohibidos; estado y carga/error/éxito están resueltos.
- [ ] Los textos visibles y errores están en catalán; no se muestra información interna ni `v-html` con datos no confiables.
- [ ] Controles nativos, etiquetas asociadas, foco gestionado, teclado operativo y contraste suficiente si la tarea toca interfaz.
- [ ] No se rompen rutas, stores ni componentes existentes; no hay estado compartido que se contamine entre vistas.
- [ ] Los estilos no ocultan foco ni contenido relevante y respetan movimiento reducido cuando hay animaciones.

## 5. Pruebas y CI

- [ ] Hay tests nuevos o actualizados con prefijo `TXXX-` o `INT-NNN-` en el título.
- [ ] Cubren la aceptación y los casos de error/validación relevantes, no solo el camino feliz.
- [ ] Los tests de backend usan PostgreSQL real cuando corresponde, preparan y limpian datos propios y no dependen del orden.
- [ ] Los mocks se limitan a servicios externos/red/tiempo y se restauran; no sustituyen la lógica bajo prueba.
- [ ] No se han debilitado, omitido ni borrado aserciones o tests para obtener verde.
- [ ] La evidencia muestra `npm run test:backend` correcto; si hay interfaz, `npm run test:e2e`; la CI del plan está verde.

## 6. Evidencia y clasificación

- [ ] Cada bloqueante indica `archivo:línea`, función o símbolo, esperado, observado y criterio incumplido.
- [ ] Las notas no bloqueantes no impiden cumplir la aceptación y no piden cambios de alcance.
- [ ] Los fallos de entorno se distinguen de bugs y se documentan con el comando y el mensaje relevante.
- [ ] La revisión no ha modificado código ni tests; solo devuelve hallazgos y, si corresponde, la entrada del log.
