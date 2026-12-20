# Stack

Versiones fijadas. El parche exacto se fija en `package.json` en la tarea que instale cada dependencia.

| Área | Tecnología | Versión |
| --- | --- | --- |
| Runtime | Node.js LTS | 24.x |
| Gestor de paquetes | npm | 11.x |
| Backend | Express | 5.x |
| Base de datos | PostgreSQL | 17.x |
| Acceso a BD | pg | 8.x |
| Tiempo real | ws | 8.x |
| Frontend | Vue | 3.5.x |
| Estado | Pinia | 3.x |
| Build | Vite | 7.x |
| Oficina | Phaser | 3.90.x |
| 3D en web | Three.js | r180 o superior |
| 3D offline | Blender | 4.5 LTS |
| Tests backend | Vitest | 4.x |
| Tests interfaz | Playwright (runner + MCP) | 1.5x |
| Recursos visuales | ComfyUI local + MCP `comfy-mcp` | ComfyUI 0.49.x |
| Diseño / brandbook | MCP OpenDesign (CLI `od`) | configurado; requiere daemon en 127.0.0.1:7456 |
| Agentes | OpenCode (instalación global) | versión instalada |
| Control de versiones | Git | instalado |
| Lenguaje | JavaScript (sin TypeScript) | ES2023+ |

## Integraciones MCP

- `comfy-mcp`: local, ya configurado en el `opencode.jsonc` global; ComfyUI en `127.0.0.1:8188`. Lo usa `agente-comfy`.
- **OpenDesign MCP**: configurado en el `opencode.jsonc` global desde el plan 007 (`od mcp install opencode`; bloque `open-design`, `type: "local"`, `command: ["od", "mcp", "--daemon-url", "http://127.0.0.1:7456"]`, sin secretos). Es una herramienta para los agentes IA del departamento de Diseño (brandbook y diseño de páginas web); el backend de la app no lo usa. Requiere la app de OpenDesign (open-design.ai) abierta o `od --no-open`, con el daemon en `127.0.0.1:7456`. No tiene API key propia. El bloque `open-design` ejecuta `cmd /c od mcp --daemon-url http://127.0.0.1:7456`; `od` es el shim `C:\Users\bield\.local\bin\od.cmd`, que invoca la CLI empaquetada con `ELECTRON_RUN_AS_NODE=1`.
- Lanzador `scripts\opencode-opendesign.cmd`: comprueba y arranca el daemon de OpenDesign en el puerto fijo 7456 (mediante el shim `od`) y después abre OpenCode con los argumentos que se le pasen. Úsalo en lugar de `opencode` (doble clic o `scripts\opencode-opendesign.cmd`) para evitar el error del MCP al abrir la sesión.
- `blender`: local, ya configurado en el `opencode.jsonc` global (`blender-mcp.exe`, puerto 9876). Requiere Blender abierto con el add-on MCP activado. Para el departamento de Diseño 3D.
- Playwright MCP: solo el tester.

## Comandos y variables de entorno

Se completan en el sprint 1, cuando exista `package.json`. Los secretos van en `.env` o en variables de entorno, nunca en el código.
