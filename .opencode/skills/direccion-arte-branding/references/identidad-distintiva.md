# Identidad distintiva

Pasar de un brief a una identidad que no parezca una plantilla. El resultado se guarda como documento de marca del proyecto y alimenta `DESIGN.md`.

## 1. Brief mínimo

Antes de proponer nada, reúne:

- Qué vende el negocio y a quién.
- Competencia directa (2-3 referencias) y qué hacen visualmente igual.
- Emoción que debe provocar la marca (confianza, energía, calma, lujo, cercanía...).
- Idioma del copy visible y restricciones técnicas: landing Vue 3.5 + Three.js r180+, 3D, OpenDesign con daemon local en `127.0.0.1:7456`.

Si falta un dato que cambia decisiones, pregúntalo; no lo inventes.

## 2. Concepto creativo

- Escríbelo en una frase: "Marca X hace sentir [emoción] a [público] mediante [idea visual]".
- Deriva 3 palabras de territorio (p. ej. `precisión`, `taller`, `luz`). Todo lo demás debe justificarse con ellas.
- Define un mecanismo visual propio (material, geometría, patrón, escena) que no use la competencia.
- Prueba de fuego: si el concepto sirve para cualquier empresa del sector, no es un concepto.

## 3. Territorio visual

- Incluye al menos una decisión contra-intuitiva y defendible (tipografía de época, fondo claro en un sector oscuro, ilustración propia...).
- Materiales y texturas: qué se ve y cómo se siente (papel, metal cepillado, cristal, cerámica, pixel-art).
- Composición: retícula, aire, escala (titulares enormes, mucho blanco, densidad técnica...).
- Referencias en dos listas: inspiración fuera del sector y competencia (para saber qué evitar).

## 4. Identidad verbal

- Tono en 3 adjetivos + 1 frase de ejemplo.
- Vocabulario propio del sector y palabras prohibidas (jerga vacía como "soluciones innovadoras").
- Microcopy de ejemplo: CTA principal, confirmación, error y estado vacío.
- Idioma visible según el cliente; código e identificadores en inglés.

## 5. Paleta con roles y hex

| Rol | Token | Hex ejemplo | Uso |
| --- | --- | --- | --- |
| Fondo base | `--color-bg` | `#F4EFE6` | Fondo de página |
| Superficie | `--color-surface` | `#FFFFFF` | Tarjetas y paneles |
| Texto principal | `--color-text` | `#1B1A17` | Titulares y cuerpo |
| Texto secundario | `--color-text-muted` | `#5E5A52` | Apoyos y metadatos |
| Acción | `--color-action` | `#C8451F` | Botón primario y enlace |
| Acción hover | `--color-action-hover` | `#A83616` | Estado hover |
| Acento | `--color-accent` | `#1F6F78` | Detalle, foco y datos |
| Borde | `--color-border` | `#D8D0C2` | Separadores |

- Máximo 6 colores base con rol; las variantes salen de opacidades o mezclas de tokens.
- Evita negro puro `#000000` y texto blanco puro sobre color: usa tintes del territorio.
- Comprueba el contraste de cada par texto/fondo (AA 4.5:1; 3:1 en texto grande y UI) y anota el ratio.
- Regla 60-30-10: fondo dominante, texto/superficie y la acción como acento escaso.

## 6. Tipografía y jerarquía

- Una familia display con carácter + una de texto legible; máximo 2. Fallback: `system-ui, sans-serif` o serif equivalente.
- Justifica la elección en una línea (época, proporción, contraste, personalidad).
- Define jerarquía: display (hero), h1, h2, h3, cuerpo, small/label con tamaños fluidos `clamp()` (detalle en `design-systems`).
- Prueba el alfabeto completo en catalán y español (ç, l·l, à, è, ó, ñ, ¿, ¡).
- Si dudas, contrasta: display con carácter + texto neutro. Evita dos sans neutras.

## 7. Aplicaciones

- Hero de landing (titular, subtítulo, CTA y qué va detrás: canvas 3D o imagen).
- Cabecera y navegación, botones (primario, secundario, ghost), tarjeta de servicio, formulario y pie.
- Piezas 3D: material y color guía para `blender` e `iluminacion-3d-web`.
- Otras piezas solo si el brief las pide; no inventes entregables.

## 8. Checklist de diferenciación y coherencia

- [ ] El concepto cabe en una frase y no vale para cualquier empresa.
- [ ] Hay 3+ decisiones propias anotadas (tipografía, color, composición, material, voz).
- [ ] La paleta tiene roles, hex y contraste comprobado.
- [ ] Tipografías y fallbacks definidos; alfabeto catalán/español probado.
- [ ] Microcopy de ejemplo y palabras prohibidas.
- [ ] Cada aplicación usa solo las decisiones anteriores.
- [ ] Nada de efectos "porque quedan bien" sin justificación en el territorio.

## Errores típicos

- Confundir moodboard con dirección de arte: sin decisiones no hay identidad.
- Paletas de 10 colores sin rol que después no se pueden implementar como tokens.
- Tipografía sin comprobar acentos ni el carácter `·` catalán.
- Copiar la tendencia de moda (glassmorphism, neón, brutalismo) sin adaptarla y perder legibilidad.
