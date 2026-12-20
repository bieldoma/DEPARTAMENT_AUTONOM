---
name: opendesign
description: Flujo con el MCP OpenDesign (CLI `od`) para pasar de brief y dirección de arte a pantallas concretas, iterarlas con criterio y exportarlas a DESIGN.md con decisiones, tokens y componentes; úsala al generar o revisar pantallas y el documento de diseño del proyecto.
---

# OpenDesign

## Objetivo

Usar el MCP OpenDesign (`open-design`, CLI `od`) como herramienta de los agentes del departamento de Diseño para producir pantallas de brandbook y web, y convertirlas en un `DESIGN.md` implementable. El diseño se decide con criterio de marca; OpenDesign acelera la exploración, no sustituye las decisiones.

## Estado del MCP

- El MCP `open-design` está configurado en el `opencode.jsonc` global desde el plan 007: `command: ["od", "mcp", "--daemon-url", "http://127.0.0.1:7456"]`, `type: "local"`, sin secretos. Se previsualiza con `od mcp install opencode --print` y se instala con `od mcp install opencode`; antes debe estar instalada la app de OpenDesign (open-design.ai / GitHub Releases), que aporta el ejecutable `od`. El instalador escribe `opencode.json`, no el `opencode.jsonc` de este proyecto: usa `--print` y traslada solo el bloque al `.jsonc` para no duplicar ni desplazar el resto de MCP.
- OpenDesign no usa API key propia: necesita la app abierta (o `od --no-open`) con el daemon local en `127.0.0.1:7456`. Compruébalo con `od status`.
- Al empezar, comprueba si las herramientas `open-design*` están disponibles. Si no lo están (porque `od` no está instalado, el daemon no responde o OpenCode no ha recargado la config), no inventes pantallas ni resultados: registra el bloqueo, entrega brief y prompts listos, o avanza en lo que no dependa del MCP.
- Cuando estén disponibles, usa solo las herramientas que exponga el catálogo del MCP y guarda los resultados en el proyecto.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/pantallas-prompts.md](references/pantallas-prompts.md) | Al preparar el brief de pantalla, redactar prompts concretos, iterar variantes y seleccionar la definitiva. |
| [references/export-design-md.md](references/export-design-md.md) | Al convertir las pantallas y decisiones en `DESIGN.md` con tokens, componentes, uso en Vue/CSS y pendientes. |

## Reglas generales

- Antes de generar nada, la dirección de arte debe estar cerrada: concepto, territorio, paleta con roles y hex, tipografía y tono (`direccion-arte-branding`).
- Un prompt por pantalla y objetivo; nada de "hazme una web bonita". Incluye layout por secciones, componentes, estilo, tokens, contenido real, idioma y qué evitar.
- El contenido de los prompts va en el idioma visible de la interfaz (catalán/español según el cliente); las decisiones y la documentación, en español.
- Define explícitamente desktop y móvil (o el comportamiento responsive esperado); no dejes que se invente la jerarquía móvil.
- Itera con cambios acotados: máximo 2-3 rondas por pantalla y una instrucción por cambio. Conserva lo que ya funciona.
- Si hay hero con 3D, describe en el prompt el hueco del canvas, la atmósfera y la paleta; el modelo 3D real llega por `blender`/`threejs`, no se genera en OpenDesign.
- Elige una sola pantalla ganadora por flujo y anota el porqué; guarda versiones y prompts en la documentación del proyecto.
- De OpenDesign se exportan decisiones y tokens, no HTML/CSS pegado sin criterio. El código definitivo se implementa en Vue 3.5 + CSS variables (`design-systems`).
- No amplíes el número de pantallas ni de secciones sin aprobación del encargo.
- No pegues credenciales ni claves en prompts, documentos ni en el repo.

## Errores típicos

- Lanzar prompts antes de tener paleta y tipografía: salen pantallas genéricas difíciles de unificar.
- Prompts vagos que mezclan tres pantallas o piden "estilo moderno" sin decisiones.
- Aceptar la primera generación sin iterar o, al contrario, dar vueltas infinitas sin criterio de selección.
- Copiar el HTML generado en el proyecto con estilos inline y hex sueltos.
- Olvidar el responsive o describir el móvil como "lo que quede bien".
- Inventar que se usó OpenDesign cuando el daemon no estaba en marcha o las herramientas `open-design*` no respondían.
- Escribir `DESIGN.md` con tokens que no están en CSS o sin documentar descartes.

## Criterios de calidad

- Existe un brief de pantalla y un prompt completo por cada pantalla generada, guardados y versionados.
- Las pantallas elegidas cumplen el concepto y usan la paleta y tipografía de la dirección de arte.
- La jerarquía visual y el CTA principal son evidentes en desktop y móvil.
- El `DESIGN.md` contiene tokens con rol, componentes con estados, decisiones, descartes y uso en Vue/CSS.
- Cualquier desarrollador puede implementar la pantalla desde `DESIGN.md` sin abrir OpenDesign.
- Si el MCP no estaba disponible, el bloqueo y el material alternativo entregado quedan registrados.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
