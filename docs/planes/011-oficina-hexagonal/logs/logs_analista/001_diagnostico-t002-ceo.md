# 001 — Diagnóstico T002 (sprites del CEO en silla de ruedas)

- Plan: 011-oficina-hexagonal
- Tarea: T002
- Agente: analista (claude-haiku-5-5 high)
- Fecha: 2026-12-22
- Intento: analista

## Qué se hizo

1. Lectura de `specs/002_sprites-ceo.md`, de los logs de los dos intentos de agente-comfy (`logs_agente-comfy/002_sprites-ceo.md` y `003_sprites-ceo-intento-2.md`) y de `workflow.md`.
2. Lectura de las referencias de depuración (`metodo-causa-raiz.md`, `propuesta-riesgo.md`).
3. No se leyó código ni se inspeccionaron carpetas de modelos o workflows de ComfyUI: no forman parte de las fuentes permitidas al analista. Las comprobaciones que dependen de ese entorno quedan como pendientes.

## Fallo observable

La tarea pide 5 PNG: 4 fijos (down, left, right, up) y una hoja `ceo-mover` 4×4 de 1024×1024, con celdas de 256 px, filas en orden down/left/right/up, 4 frames de silla rodando por fila, mismo personaje, fondo `#FF00FF` plano y sin sombra.

Resultado tras dos intentos:

- Fijos: 4 válidos en dirección y personaje. Fallan en dos puntos: fondo rosado (~#d0508c / #e060b0, no `#FF00FF`) y sombra elíptica suave bajo la silla (la spec, paso 3, pide sin sombra).
- Hoja: intento 1 llega a 3×4 con márgenes blancos (5 variantes). Intento 2 prueba 9 variantes; la mejor (`ceo-mover-i2-e`) es 4×4 real con fondo magenta continuo, pero sin perfil derecho en ninguna fila y con filas mezcladas (fila 1: 2 frente + 2 perfil izq.; fila 2: 4 perfil izq.; fila 3: 3 perfil izq. + 1 espalda; fila 4: 2 perfil izq. + 2 espaldas).

Criterio de aceptación: no cumplido en ambos intentos.

## Evidencia

- **E1 (intento 1 y 2):** los fijos `ceo-left`, `ceo-right` y `ceo-up-v3` salen correctos con prompt de una sola figura y dirección explícita. Con una sola figura, Z-Image-Turbo sí obedece la dirección.
- **E2 (intento 2, variantes A–I):** las 9 generaciones de rejilla fallan en la asignación de direcciones a celdas. Solo cambian la redacción y la semilla (110012, 330033, 440044, 550055, 560056, 570057, 580058, 590059). Ninguna variante produce una fila completa de perfil derecho.
- **E3 (intento 2, variante E):** el propio agente describe que los perfiles salen casi siempre hacia la izquierda, y que la fila de direcciones no se respeta. Es el mismo fallo que en el intento 1.
- **E4 (intento 1 y 2):** el fondo sale rosado y los fijos conservan sombra. Ninguna redacción de prompt garantiza un color exacto ni la ausencia de sombra.
- **E5 (intento 1):** Qwen-Image-Edit 2511 no es ejecutable porque falta el `.safetensors`; solo hay GGUF y el agente no puede reescribir el loader. Por tanto, no hay generación con imagen de referencia (`analisis-down.png` no se usó).
- **E6 (intento 2):** un trabajo ajeno de textura (Trellis, ~439 s) bloqueó la cola y reinició el proceso MCP; H e I terminaron sin relanzarse.
- **E7 (ambos):** agente-comfy no tiene herramienta de escritura ni shell. No puede componer la rejilla ni normalizar el fondo.

## Por qué

### Hipótesis

| Hipótesis | Predicción | Evidencia | Estado |
| --- | --- | --- | --- |
| H1: Z-Image-Turbo (txt2img de una sola pasada) no asigna direcciones distintas a celdas de una rejilla de varios sujetos | Fijos individuales correctos; rejillas con direcciones mezcladas | E1 y E2 y E3 | **Confirmada** (causa raíz) |
| H2: la redacción de izquierda/derecha es ambigua para el modelo | Fallarían también los fijos individuales de perfil | Los fijos `left` y `right` salieron válidos (E1) | Descartada |
| H3: la semilla y el ancla de estilo no bastan para mantener el personaje | Caras o ropa distintas entre fijos y hoja | El intento 2 describe el mismo personaje en la hoja y los fijos; sin diferencias de rasgo señaladas | Descartada (débil; ver riesgo) |
| H4: el color exacto y la ausencia de sombra no se pueden obtener solo generando | Fondo distinto de `#FF00FF`; sombra presente | E4 | **Confirmada** (causa contribuyente) |
| H5: falta un modelo con imagen de referencia (edición) | Imposibilidad de usar `analisis-down.png` o los fijos como guía | E5 | **Confirmada** como límite; no explica sola el fallo, porque una rejilla de edición también exige asignar direcciones por celda |
| H6: la infraestructura (cola bloqueada, reinicio MCP) causó el fallo | Fallo de transporte o de encolado | E6: los trabajos terminaron | Descartada como causa; solo incidental |

### Causa raíz

La spec pide que una sola generación de Z-Image-Turbo produzca una rejilla de 16 celdas con una dirección fija por fila y fondo exacto. Ese modelo sí produce personajes y direcciones correctas cuando la imagen es un único sujeto (E1), pero no asigna direcciones por celda en una rejilla (E2, E3). Los dos intentos repitieron el mismo método (una rejilla en una pasada) cambiando solo redacción y semilla, por eso no convergieron.

Causa contribuyente: el color exacto y la ausencia de sombra no se pueden conseguir con generación pura (E4). La spec los pide como resultado de generación, pero necesitan un paso de normalización. Ese paso no lo puede hacer agente-comfy (E7).

### ¿La spec es realizable?

- **Con el método que prescribe (una rejilla en una pasada con Z-Image-Turbo): no.** Ya se ha intentado 14 veces entre los dos intentos.
- **Con medios locales distintos: sí, pero cambia el método.** La spec no es imposible ni contradictoria. Lo que no encaja es el método de generación y la asignación del trabajo: la composición y la normalización no están en el alcance de agente-comfy.
- **Hay un punto de la spec que no se cumple ni en el intento 2:** los fijos siguen con sombra, aunque el paso 3 pide sin sombra. Eso no se intentó corregir.

### Propuesta

Recomendada (requiere cambio de spec, aprobación del usuario):

1. Sustituir el paso 2 por generación de 16 celdas individuales con Z-Image-Turbo: 4 frames por dirección (down, left, right, up), mismo prompt ancla, misma semilla base (110012), cambiando solo la frase de dirección y de fase de la rueda. Los fijos ya generados pueden servir como primer frame de su fila.
2. Componer la rejilla 4×4 de 1024×1024 (celdas de 256 px, orden down/left/right/up) con un paso de composición determinista. Puede hacerse con script (ver riesgo) o con nodos de composición de ComfyUI sin pago. Lo ejecuta una herramienta distinta de agente-comfy.
3. Normalizar el fondo a `#FF00FF` exacto y eliminar la sombra en el mismo paso (umbral o recorte de color), también en los fijos.
4. Fila right: si no hay frames de perfil derecho fiables, generar la fila left y espejarla horizontalmente. Es válido en pixel-art para un personaje simétrico (traje, bigote), pero el usuario debe aceptarlo.

Alternativas, en orden de preferencia:

- **A. Instalar pesos de Qwen-Image-Edit 2511 (o habilitar el workflow GGUF)** y usar los fijos como referencia. Mejora la identidad, pero no resuelve la asignación de direcciones por celda: hay que combinarla con el paso 2 de la propuesta. Requiere que el usuario descargue e instale el modelo y, si es GGUF, un nodo de terceros (confirmación del usuario). Riesgo de VRAM (ver abajo).
- **C. Reducir el alcance visual de T002, T005 y T006.** Aceptar solo los 4 fijos y una hoja de perfil izquierdo, sin fila right ni cuatro frames de rueda. Es un cambio de alcance: lo decide el usuario.

No propongo una tercera tanda de rejillas con Z-Image-Turbo: está agotada.

### Riesgo

- **Riesgo: medio-alto** (cambio de spec y dependencias con T005 y T006).
- Identidad: 16 generaciones separadas pueden desviar cara, bigote o traje entre celdas aunque compartan semilla y prompt. Comprobar visualmente y descartar celdas que no encajen.
- Fase de la rueda: las 4 celdas de una fila pueden no mostrar fases de rueda coherentes. Aceptar variación leve o reducir el requisito a "silla en movimiento" si el usuario lo acepta.
- Espejado de la fila right: cambia la lateralidad del personaje; el usuario debe aceptarlo.
- VRAM para la alternativa A: la GPU tiene 16 GB, pero en el intento 1 solo había 4,3 GB libres. Un modelo de edición de ~20 GB no cabe sin liberar memoria. No está comprobado; hay que verificarlo antes de elegir A.
- Reversión: descartar la hoja compuesta y los frames intermedios. No se ha tocado ningún archivo del repositorio, así que no hay que revertir código.

### ¿Debe cambiar la spec?

**Sí.** Cambios propuestos, pendientes de aprobación del usuario:

- Paso 2: la hoja se genera como 16 celdas individuales y se compone en una rejilla 4×4 (no como una sola generación).
- Paso 3: el fondo `#FF00FF` exacto y la ausencia de sombra se obtienen con un paso de normalización explícito, aplicable también a los fijos.
- Paso 4: permitir composición y normalización fuera de la generación (script o nodos de ComfyUI sin pago), indicando quién lo ejecuta.
- Criterio de aceptación: añadir "fijos sin sombra y fondo `#FF00FF`" y "fila right presente o espejada, según decisión del usuario".

Si el usuario elige la alternativa C, la spec cambia en el alcance de la fila right y de los frames de rueda, y T005/T006 deben adaptarse.

## Archivos

- leído: `docs/planes/011-oficina-hexagonal/specs/002_sprites-ceo.md`
- leído: `docs/planes/011-oficina-hexagonal/logs/logs_agente-comfy/002_sprites-ceo.md`
- leído: `docs/planes/011-oficina-hexagonal/logs/logs_agente-comfy/003_sprites-ceo-intento-2.md`
- leído: `workflow.md`
- leído: `.opencode/skills/depuracion-sistematica/references/metodo-causa-raiz.md`
- leído: `.opencode/skills/depuracion-sistematica/references/propuesta-riesgo.md`
- creado: `docs/planes/011-oficina-hexagonal/logs/logs_analista/001_diagnostico-t002-ceo.md`
- no modificado: ningún otro archivo.

## Resultado

Criterio de aceptación de T002: no cumplido en los intentos 1 y 2.

Diagnóstico: causa determinada (H1 confirmada; H4 y H5 como contribuyentes). La spec no es imposible, pero el método que prescribe no es viable con los medios locales actuales. **La spec debe cambiar** y la tarea queda `bloqueada` hasta que el usuario decida entre la propuesta recomendada y la alternativa C.

## Problemas y pendientes

Decisiones del usuario:

1. Aprobar el cambio de spec (método de la hoja y paso de normalización).
2. Elegir entre la propuesta recomendada y la alternativa C (reducir alcance de T002, T005 y T006).
3. Si se quiere la alternativa A: instalar Qwen-Image-Edit 2511 y confirmar si cabe en la GPU.
4. Decidir quién hace la composición y la normalización: un script (fuera del alcance actual de agente-comfy) o nodos de ComfyUI sin pago.

Comprobaciones no hechas por el analista (no son fuentes permitidas; las debe hacer el orquestador o el usuario):

- Estado real de los modelos locales y de la VRAM libre antes de elegir A.
- Semilla y prompt exactos del fijo `ceo-up-v3` (el log del intento 1 no los registra todos).
- Si la fila right se puede espejar sin cambiar la identidad del personaje (revisar visualmente).

Otros pendientes:

- Renombrar el archivo de hoja a `ceo-mover.png` en el paso final (hoy es `ceo-mover-i2-e_00001_.png`).
- Los fijos `ceo-down/left/right/up` necesitan el mismo paso de normalización (fondo y sombra) antes de integrarse.
- T005 y T006 dependen del layout de la hoja: revisar si cambian según la decisión.
- El log del intento 1 indica que el agente-comfy no escribe logs: el orquestador debe guardar el contenido devuelto, como ya ha hecho.
