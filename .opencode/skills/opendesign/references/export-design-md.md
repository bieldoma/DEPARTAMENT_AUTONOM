# Exportación a DESIGN.md

`DESIGN.md` es el contrato de diseño del proyecto: resume identidad, tokens, componentes y decisiones para que desarrollo (Vue 3.5 + CSS) y 3D puedan implementar sin adivinar. Se guarda como documento del proyecto junto al brandbook.

## 1. Qué extraer de OpenDesign y qué no

- **Extrae**: decisiones visuales (paleta con roles, tipografía, espaciado, radios, estilo de componentes, jerarquía de pantallas) y el flujo elegido.
- **No vuelques**: HTML/CSS generado por OpenDesign con estilos inline, hex sueltos o estructura arbitraria. Se traduce a tokens semánticos pensados para `design-systems`.
- Anota siempre qué pantalla/versión de OpenDesign originó cada decisión.

## 2. Estructura obligatoria

1. **Resumen y concepto**: negocio, público, concepto en una frase y territorio visual.
2. **Identidad verbal**: tono, microcopy, palabras prohibidas, idioma visible.
3. **Paleta**: tabla token semántico, hex, rol, uso y contraste comprobado.
4. **Tipografía**: familias con fallback, escala (display a label), line-height, tracking y carga.
5. **Sistema**: espaciado 4/8, radios, sombras, z-index, duración y curvas de motion.
6. **Componentes**: botón, enlace, input, tarjeta, cabecera, pie; con estados (default, hover, active, focus-visible, disabled, error si aplica).
7. **Pantallas y flujo**: lista ordenada, qué se ve en el primer viewport, comportamiento móvil y papel del canvas 3D si existe.
8. **Uso en Vue/CSS**: variables CSS de referencia, convención de nombres y reglas de consumo.
9. **Decisiones y descartes**: qué se eligió, alternativas rechazadas y por qué (una línea cada una).
10. **Pendientes y riesgos**: MCP sin disponibilidad, piezas 3D, textos por confirmar, deuda visual asumida.

## 3. Plantilla mínima

```markdown
# DESIGN.md — <Proyecto>

## Concepto
<frase> · Territorio: <3 palabras>

## Paleta
| Token | Hex | Rol | Uso | Contraste |
| --- | --- | --- | --- | --- |
| `--color-bg` | `#F4EFE6` | Fondo | Fondo de página | — |
| `--color-text` | `#1B1A17` | Texto | Titulares y cuerpo | 13.2:1 sobre bg |
| `--color-action` | `#C8451F` | Acción | Botón primario | 4.6:1 con texto blanco |

## Tipografía
Display: <familia>, fallback. Texto: <familia>, fallback.
Escala: display `clamp(2.5rem, 6vw, 5rem)`, h1 2-3rem, h2 1.5-2rem, body 1rem, small 0.875rem.

## Sistema
Espaciado 4/8 · Radios 4/8/16/999 px · Sombras sm/md/lg · Motion: fast 160ms, ui 240ms, section 700ms, ease-out.

## Componentes
### Botón
Estados: default, hover, active, focus-visible, disabled, loading.
Tokens: `--button-bg`, `--button-bg-hover`, `--button-radius`, `--button-padding-block/inline`.

## Uso en Vue/CSS
`:root` en un único CSS global; componentes consumen solo `var(--token)`; sin hex en `.vue`.

## Decisiones y descartes
- Se eligió <X> por <motivo>; se descartó <Y> por <motivo>.

## Pendientes
- <pendiente con responsable o condición>
```

## 4. Pasos de exportación

1. Revisa la pantalla ganadora y su prompt/versión guardados.
2. Lista los colores, tipos y espaciados usados y normalízalos a la escala del sistema (múltiplos de 4/8, máximo 2 familias).
3. Contrasta cada dato con `direccion-arte-branding`; si hay conflicto, gana la dirección de arte aprobada o se corrige y anota.
4. Escribe `DESIGN.md` con la estructura completa y sin secciones vacías.
5. Verifica que cada token citado exista en el CSS real (cuando ya exista) y que los contrastes estén calculados.
6. Registra la ruta y versión del documento en el proyecto; al cambiar tokens o componentes, actualiza `DESIGN.md` en el mismo cambio.

## 5. Errores típicos

- Pegar capturas o código de OpenDesign como única documentación.
- Tokens con nombre genérico (`--color1`) o sin rol.
- Describir componentes sin estados ni medidas.
- Documento desactualizado respecto a lo implementado.
- Mezclar idiomas: documentación en español, tokens/identificadores en inglés, copy visible en catalán/español.
- Omitir descartes y pendientes, lo que obliga a redescubrirlos después.

## Checklist

- [ ] Las 10 secciones existen y tienen contenido concreto.
- [ ] Paleta con roles, hex y contraste; máximo 2 familias tipográficas.
- [ ] Espaciado, radios, sombras, z-index y motion incluidos.
- [ ] Componentes con estados y tokens asociados.
- [ ] Uso en Vue/CSS descrito y coherente con `design-systems`.
- [ ] Decisiones, descartes y pendientes anotados.
- [ ] Coincide con el CSS/tokens reales y está versionado en el proyecto.
