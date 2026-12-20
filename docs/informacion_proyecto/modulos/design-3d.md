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

2026-12-20 — plan 002-landing-3d (sprint 2): MCP `blender` en la configuración global de OpenCode (puerto 9876) y agente declarado `.opencode/agents/agente-3d.md` (subagent, `opencode-go/deepseek-v4.1-flash#high`, permisos `blender*`, sin shell, delegación, edición ni Playwright). Módulo `src/server/modules/design-3d/` (`design-3d.service.js`, `design-3d.controller.js`, `design-3d.routes.js`) cableado en `app.js`: `POST /api/projects/:id/design-3d` con tipo `model` o `scene` guarda modelos y escenas en `storage/projects/<id>/3d/` (`../` devuelve 400 `VALIDATION_ERROR`, responde 201). Modelo de prueba `storage/projects/1/3d/model.glb` (cubo PBR azul, 1992 bytes) exportado con Blender 5.3.1 headless (`blender.exe --background --python`, `bpy.ops.export_scene.gltf`), porque el puente MCP no escuchaba en el puerto 9876. Plantilla de landing con Three.js r180 por CDN jsDelivr y `GLTFLoader` en `templates/landing/` (`index.html`, `styles.css`, `scene.js`), con toroide de reserva y marcadores `{{NOM_EMPRESA}}`, `{{TITOL_HERO}}`, `{{TEXT_HERO}}`, `{{SERVEI_1}}`…`{{SERVEI_3}}`, `{{CONTACTE}}` y `{{MODEL_GLB}}`. Pendiente del propietario: abrir Blender con el add-on MCP activo en 9876 o definir `BLENDER_PATH` y reiniciar OpenCode.
