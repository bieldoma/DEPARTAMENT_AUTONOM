# Propuesta, riesgo y cambio de spec

## Estructura de la propuesta para el implementador

1. **Causa raíz** (una o dos frases, enlazada a la evidencia del log).
2. **Objetivo del cambio**: qué debe pasar que ahora no pasa.
3. **Pasos numerados** en orden de ejecución. Sin pegar código completo; si hace falta, una firma o una línea de ejemplo que cumpla `codigo-biel`.
4. **Archivos probables**: ruta relativa y qué cambia en cada uno (función, capa o archivo nuevo).
5. **Pruebas a añadir o corregir**: nombre con prefijo `TXXX-` o `INT-NNN-`, qué entradas y qué se espera.
6. **Comandos de verificación**: test concreto, `node --check` en archivos tocados, CI local si aplica.
7. **Riesgo** y plan de reversión.
8. **¿Debe cambiar la spec?** Sí o no, con detalle.
9. **Dudas abiertas** para el orquestador o el usuario (solo si bloquean).

Ejemplo corto de pasos:

```
1. En src/server/modules/notes/note.model.js, aceptar priority ausente como 'medium'.
2. En notes.service.js, no lanzar 400 si fields solo contiene priority.
3. Añadir test T024 en tests/backend/notes.test.js: POST sin priority responde 201.
Verificar: npm test -- tests/backend/notes.test.js (todo verde).
```

## Archivos probables

- Indica el módulo y capa correctos según la arquitectura: model, repository, service, controller, routes; en frontend: view, component, store, service.
- Si hay migración de base de datos, nómbrala (`src/server/db/migrations/NNN_nombre.sql`) y advierte que un cambio de esquema aplicado no se edita: se crea una nueva.
- Marca como "posible" solo lo que no puedas confirmar por logs; evita listar medio repositorio.

## Valoración del riesgo

| Riesgo | Cuándo | Acción en la propuesta |
| --- | --- | --- |
| Bajo | Cambio local en una capa, con test que lo cubre, sin contrato ni datos afectados. | Verificar con test. |
| Medio | Varios módulos, UI compartida, eventos WebSocket o rendimiento con datos reales. | Listar regresiones a probar y tests de integración. |
| Alto | Cambio de esquema, contrato de API o eventos, autenticación, borrado de datos o cambio de spec. | Requiere aprobación del usuario vía orquestador; incluir reversión y compatibilidad. |

- Nada de "riesgo ninguno": si se tocó comportamiento observable, indica qué podría romperse.
- Plan de reversión breve: revertir el commit del implementador, o migración correctiva si hubo SQL aplicado.

## ¿Cuándo debe cambiar la spec?

- La spec es contradictoria con un requisito del proyecto o entre sus propios criterios.
- El comportamiento pedido es imposible con la arquitectura o el contrato existente.
- El test y la spec esperan cosas distintas y no queda claro cuál es la intención.
- La solución requiere ampliar alcance (nuevo endpoint, evento, tabla o campo observable).

En esos casos: no lo decide el implementador ni el analista. Redacta qué apartado cambia, texto propuesto y motivo, y márcalo "pendiente de aprobación del usuario". Si el arreglo cabe dentro de la spec actual, declara explícitamente "la spec no cambia".

## Errores típicos

- Proponer "refactorizar el módulo" sin relación con la causa.
- No indicar pruebas ni verificación.
- Esconder un cambio de contrato o de esquema en un paso menor.
- Pedir cambio de spec para evitar implementar lo acordado.
- Escribir el código completo en la propuesta (el analista no implementa).

## Calidad

El resumen al orquestador contiene en pocas líneas: causa raíz, propuesta en una frase, riesgo y si la spec debe cambiar. El log completo sigue el formato de `workflow.md` y se guarda donde permitan los permisos del rol.
