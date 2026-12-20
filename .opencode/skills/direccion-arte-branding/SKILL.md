---
name: direccion-arte-branding
description: Define direcciones de arte e identidades con carácter propio (concepto, territorio visual, paleta, tipografía, voz y movimiento) y evita plantillas genéricas; úsala antes de diseñar con OpenDesign o de producir cualquier pieza de marca.
---

# Dirección de arte y branding

## Objetivo

Convertir un brief de negocio en una identidad reconocible y coherente: un concepto que se explica en una frase, un territorio visual que no se confunde con una plantilla y reglas suficientes para aplicarla en web, 3D y motion. Alimenta a `opendesign` (pantallas y `DESIGN.md`), a `design-systems` (tokens) y a `iluminacion-3d-web` (mood de la escena).

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/identidad-distintiva.md](references/identidad-distintiva.md) | Al crear o revisar concepto, territorio visual, identidad verbal, paleta con roles y hex, tipografía con jerarquía, aplicaciones y checklist de diferenciación. |
| [references/motion-branding.md](references/motion-branding.md) | Al decidir cómo se mueve la marca (curvas, duración, tono y usos) para interfaz, scroll, transiciones y piezas 3D. |

## Reglas generales

- Documentación en español; nombres de marca y copy visibles en el idioma del cliente.
- Si faltan datos clave, pide antes de crear: negocio, público y emoción que debe provocar.
- Primero el concepto; después la ejecución. Si una decisión visual no se justifica con el concepto, se descarta.
- Huye de la plantilla mental "SaaS azul con degradado", "landing oscura con neón" o "moodboard de Pinterest" sin relación con el negocio.
- Paleta con roles y hex; máximo 2 familias tipográficas (display + texto) con fallback del sistema.
- Contraste mínimo AA: 4.5:1 en texto normal y 3:1 en texto grande, iconos y bordes de control.
- La identidad verbal pesa igual que la visual: tono, vocabulario, microcopy y palabras prohibidas.
- El movimiento es parte de la marca: curva, duración y tono se definen una vez y se reutilizan.
- Respeta `prefers-reduced-motion`: toda pieza con movimiento tiene versión estática equivalente.
- Entrega decisiones aplicables (tokens, jerarquía, usos), no solo inspiración.
- El brandbook debe poder volcarse a `DESIGN.md` (ver `opendesign`) y a CSS variables (ver `design-systems`).
- El MCP `open-design` depende de que OpenDesign esté abierto (o `od --no-open`) con el daemon en `127.0.0.1:7456`: no asumas que responde; si no está, trabaja con documentos y registra el bloqueo.
- No amplíes el alcance: una identidad para una landing no es un manual de 80 páginas.

## Errores típicos

- Empezar por la paleta o por generar pantallas en OpenDesign antes de definir el concepto.
- Elegir colores y tipografías por gusto personal sin relación con público ni sector.
- Acumular recursos: 3 tipografías, 8 colores sin rol, degradados y sombras por defecto a la vez.
- Presentar un moodboard sin traducirlo a decisiones que se puedan implementar.
- Motion decorativo (rebotes, giros, parallax en todo) que contradice un tono sobrio.
- Copiar a la competencia en vez de diferenciarse de ella.
- Usar hex que fallan contraste y descubrirlo al final.

## Criterios de calidad

- Concepto en una frase y territorio visual en tres palabras clave.
- Paleta con roles, hex y contraste comprobado; tipografía con jerarquía y fallback.
- Identidad verbal con ejemplos de microcopy para CTA, éxito y error.
- Especificación de movimiento con curva, duración y tono.
- Al menos tres decisiones propias que una plantilla no tomaría.
- Aplicaciones concretas: hero, cabecera, botones, tarjetas, formulario, pie y pieza 3D.
- Todo listo para pasar a tokens y a `DESIGN.md` sin preguntas abiertas.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).
