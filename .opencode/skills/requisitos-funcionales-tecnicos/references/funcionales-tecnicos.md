# Redacción y priorización de requisitos

## 1. Requisitos funcionales (RF)

Formato: **actor + acción + resultado observable**.

```markdown
| ID | Requisito | Criterios de aceptación | Prioridad |
| --- | --- | --- | --- |
| RF-001 | El propietario puede lanzar un encargo describiendo la empresa. | Dado un encargo válido, cuando lo envía, entonces se crea el proyecto y se muestra su estado inicial. | Must |
| RF-002 | El propietario puede ver las acciones pendientes de aprobación. | Con una acción sensible pendiente, el listado la muestra con su descripción y estado "pendiente". | Must |
```

Pasos:

1. Escribe el requisito con el vocabulario del propietario y del dominio (encargo, proyecto, entregable, reunión, autorización…).
2. Parte de criterios de aceptación con **Dado / Cuando / Entonces**; si el criterio es simple, una frase verificable basta.
3. Revisa que no mezcle dos comportamientos: si aparecen dos "entonces" independientes, divide en dos RF.
4. Incluye el caso de error o de límite cuando la regla de negocio lo requiera (entrada inválida, permiso denegado, acción ya realizada).
5. No metas nombres de endpoints, tablas ni componentes; si el propietario los exige, anótalos como restricción aparte.

## 2. Requisitos no funcionales (RNF)

Categorías a revisar (no todas aplican a cada encargo):

| Categoría | Qué fijar | Ejemplo verificable |
| --- | --- | --- |
| Rendimiento | Tiempo de respuesta, carga | "En local, `GET /api/projects` responde en < 500 ms con 50 proyectos." |
| Seguridad y secretos | Validación, permisos, secretos | "Toda entrada de la interfaz se valida en el backend; los secretos viven en `.env`, nunca en el repo." |
| Datos | Persistencia y privacidad | "PostgreSQL es la única persistencia; la interfaz no accede a PostgreSQL directamente." |
| Idiomas | Textos y documentación | "Los textos visibles y errores de la interfaz se muestran en catalán; la documentación va en español." |
| Accesibilidad | Navegación, contraste | "Los formularios se pueden completar con teclado y los campos tienen etiqueta asociada." |
| Fiabilidad | CI, tests | "Cada bug corregido añade un test; la CI ejecuta Vitest y Playwright en cada push." |
| Mantenibilidad | Estructura, convenciones | "Código JavaScript ESM en inglés con comentarios en español." |
| Compatibilidad | Navegadores/dispositivos | "La interfaz funciona en las dos últimas versiones de Chrome y Firefox." |

Regla: si un RNF no se puede medir ni comprobar por inspección concreta, reescríbelo o elimínalo.

## 3. Priorización MoSCoW

| Prioridad | Significado | Regla |
| --- | --- | --- |
| **Must** | Sin ello el encargo no cumple su objetivo | Puede verificarse en la primera entrega; no debe superar ~60 % del esfuerzo |
| **Should** | Importante, pero hay una alternativa temporal | Entra salvo que el esfuerzo desborde el plan |
| **Could** | Deseable si sobra margen | No bloquea la entrega |
| **Won't** | Explícitamente fuera de este alcance | Se lista con el motivo y cuándo podría revisarse |

Buenas prácticas:

- Asigna la prioridad en la misma fila del requisito y revisa el conjunto con el propietario.
- Un requisito no puede ser "Must" por inercia: si quitarlo no impide el objetivo, baja a Should/Could.
- Lo que el usuario no pidió nunca asciende a Must sin su ok.
- "Won't" no es "no importante": es "fuera de este alcance".

## 4. Marcar hipótesis y vacíos

- `[Hipótesis]` delante del requisito o criterio cuando se apoya en un supuesto no validado; indica qué dato lo confirmaría.
- Si un requisito depende de una duda abierta del encargo, no lo inventes: déjalo como `[Hipótesis]` o `Won't` y pregunta.

## Errores típicos

- Requisito compuesto: "El propietario crea proyectos y los comparte con clientes".
- Criterio que repite el requisito sin observación nueva.
- RNF copiado de una plantilla sin adaptarlo al proyecto ni darle número.
- Todo en Must para que "no se caiga nada".
- Sin columna de prioridad o prioridades asignadas después de planificar tareas.

## Criterios de calidad

- Cada RF tiene actor, acción y resultado observable.
- Cada RNF tiene métrica o comprobación concreta.
- Cada requisito tiene ID, prioridad y al menos un criterio de aceptación.
- Must/Should/Could/Won't están revisados con el propietario.
