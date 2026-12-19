# Módulo design

## Responsabilidad

Departamento Creativo: dirección creativa, identidad y brandbook, y diseño visual de la página web.

## Especificación

- El brandbook (identidad, paleta, tipografía, estilo) y el diseño de páginas web los generan los agentes IA del departamento de Diseño usando el MCP Google Stitch.
- El MCP Google Stitch es una herramienta de esos agentes en OpenCode, no del backend de la app: el backend no lo llama directamente. Todavía no está configurado en `opencode.jsonc`; hay que añadirlo.
- Guarda propuestas, versiones y el sistema de diseño resultante (p. ej. `DESIGN.md`) como documentos del proyecto.
- El propietario ve lo que va produciendo el departamento y su estado mientras se detalla una web.
- Un cambio pedido por el propietario por prompt al CEO se registra como revisión y este departamento lo implementa.
- Colabora con Desarrollo y con Diseño 3D.

## Flujo

1. Análisis aporta requisitos.
2. El departamento propone dirección creativa y brandbook.
3. Genera el diseño de la web.
4. El propietario revisa; si pide cambios, se registran y se aplican.

## Permisos

- Escritura: backend.
- Lectura: interfaz de gestión.
- Agentes del departamento de Diseño: acceso al MCP Google Stitch (agentes pendientes de definir).

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.
