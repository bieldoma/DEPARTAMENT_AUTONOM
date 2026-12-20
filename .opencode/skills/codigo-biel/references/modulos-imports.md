# Módulos e imports

## package.json

El proyecto entero es ESM. Debe existir `"type": "module"` en la raíz de `package.json`.

```json
{
  "name": "ai-agency-office",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "start": "node src/server/index.js",
    "test": "vitest run"
  }
}
```

- Sin `"type": "module"`, Node interpreta `.js` como CommonJS y los `import` fallan.
- No mezcles archivos `.cjs` salvo necesidad justificada por una herramienta; si aparece uno, documéntalo en la tarea.

## Imports de Node con prefijo node:

```js
import { readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
```

- Incorrecto: `import fs from 'fs'`, `import { join } from 'path'`, `const crypto = require('node:crypto')`.
- En código de navegador (`src/client/`, `src/game/`) no se importan módulos de Node; los paquetes externos van sin prefijo (`vue`, `pinia`, `phaser`, `express`, `pg`, `ws`).

## Imports locales

- Siempre con extensión `.js` (ESM de Node no resuelve extensiones): `import { HttpError } from '../../shared/http-error.js';`.
- Exportaciones nombradas por defecto: `export function createNotesService(...) {}`; `export const NOTE_PRIORITIES = [...]`; usa `export default` solo si el framework o herramienta lo exige (por ejemplo un componente `.vue` o configuración de Vite).
- Orden dentro del archivo: primero `node:`, luego dependencias externas, luego módulos locales. Una línea por import.
- Agrupa los imports al inicio; no hagas imports dinámicos dentro de funciones salvo carga condicional justificada.

## __dirname y rutas

En ESM no existe `__dirname`. Se obtiene así:

```js
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.join(currentDir, 'migrations');
```

## Variables de entorno

- En servidor: `process.env` se lee una sola vez en `src/server/config/env.js` y se exporta un objeto `env`; el resto del código importa `env`.
- En cliente (Vite): solo variables públicas con prefijo `VITE_` vía `import.meta.env`.
- Nunca escribas secretos en código, tests ni documentación.

## Errores típicos

- `import { x } from './archivo'` sin `.js` en backend (Vite lo tolera, Node no).
- `require()` o `module.exports` heredados de ejemplos de internet.
- Importar `pool` directamente en un repository saltándose la inyección de dependencias.
- Importar desde `src/client` un módulo de `src/server`; lo compartido va en `src/shared`.

## Calidad

- `node --check` sobre cada archivo nuevo y arranque real del servidor o de Vitest antes de entregar.
