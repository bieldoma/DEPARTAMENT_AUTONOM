# Stores y servicios

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

`src/client/services/api.js` centraliza `fetch`, cabeceras y errores en catalán.

```js
export class ApiError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields || null;
  }
}
export async function request(path, options) {
  const config = { method: 'GET', headers: { 'Content-Type': 'application/json' } };
  if (options) {
    if (options.method) { config.method = options.method; }
    if (options.body) { config.body = JSON.stringify(options.body); }
    if (options.token) { config.headers.Authorization = 'Bearer ' + options.token; }
  }
  let response;
  try {
    response = await fetch('/api' + path, config);
  } catch (networkError) {
    throw new ApiError(0, 'NETWORK_ERROR', 'No s\'ha pogut connectar amb el servidor.');
  }
  let body = null;
  try { body = await response.json(); } catch (parseError) { body = null; }
  if (!response.ok) {
    let error = {};
    if (body && body.error) {
      error = body.error;
    }
    throw new ApiError(
      response.status,
      error.code || 'UNKNOWN_ERROR',
      error.message || 'S\'ha produït un error inesperat.',
      error.fields || null
    );
  }
  if (body) {
    return body.data;
  }
  return null;
}
```
## Servicio de dominio
Un archivo por recurso en `src/client/services/projects.service.js`; funciones con nombre exportadas en un objeto:
```js
import { request } from './api.js';
function list() { return request('/projects'); }
function create(input) { return request('/projects', { method: 'POST', body: input }); }
export const projectsService = { list, create };
```
## Store Pinia (setup store)

`src/client/stores/projects.store.js` con `defineStore` y función con nombre.

```js
import { ref } from 'vue';
import { defineStore } from 'pinia';
import { projectsService } from '../services/projects.service.js';
export const useProjectsStore = defineStore('projects', function createProjectsStore() {
  const items = ref([]);
  const loading = ref(false);
  const error = ref('');
  async function load() {
    loading.value = true;
    error.value = '';
    try {
      items.value = (await projectsService.list()) || [];
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }
  async function create(input) {
    error.value = '';
    try {
      const created = await projectsService.create(input);
      items.value.push(created);
      return created;
    } catch (err) {
      error.value = err.message;
      throw err;
    }
  }
  return { items, loading, error, load, create };
});
```

- `load` no lanza: guarda el mensaje en `error` para que la vista lo muestre en catalán.
- `create` relanza para que el formulario sepa que falló y lea `err.fields`; la vista lo captura con `try/catch`.
- El componente no llama al servicio directamente: usa el store. Búsquedas en arrays con bucle `for`; sin `.find`, `forEach`, spread ni arrows.
- Errores típicos: duplicar `fetch` en componentes, no limpiar `error` al reintentar, mostrar `err.stack` o mensajes en inglés, o actualizar estado con spread (`{ ...state, x }`) en vez de asignar propiedad a propiedad.
