# Módulo design-3d

## Responsabilidad

Departamento de Diseño 3D: modelado, escenas y objetos, recursos 3D, experiencias interactivas, optimización y exportación.

## Especificación

- Herramientas: Blender (modelado y exportación) y Three.js (experiencias 3D en la web).
- Entrega en formato optimizado para web (p. ej. glTF/GLB).
- Es el departamento más complejo y el más importante: se implementa desde los primeros sprints, no se pospone.
- El flujo "prompt de empresa → landing page con 3D" se declara en el sprint 1 y se implementa en el sprint 2.
- Blender se usa a través del MCP `blender` (ya configurado en el `opencode.jsonc` global: `blender-mcp.exe`, puerto 9876). Requiere Blender abierto con el add-on MCP activado. El agente con acceso a este MCP está pendiente de definir.

## Flujo

1. El departamento recibe el encargo creativo y técnico.
2. Modela y exporta las piezas.
3. Desarrollo las integra con Three.js en la web.
4. Calidad valida el resultado.

## Permisos

- Escritura: backend.
- Lectura: interfaz de gestión.

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.
