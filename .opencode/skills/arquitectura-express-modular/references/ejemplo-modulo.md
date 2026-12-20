# Ejemplo completo de módulo

> Reglas obligatorias de código: todo el JavaScript (incluidos ejemplos, scripts de Vue y tests) sigue `codigo-biel`: [modulos-imports.md](../../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../../codigo-biel/references/prohibiciones-ejemplos.md).

Módulo `notes` en `src/server/modules/notes/`. Todos los archivos siguen `codigo-biel`.

## model

```js
// note.model.js
export function validateNoteInput(input) {
  const fields = {};
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' } };
  }
  let title = '';
  if (typeof input.title === 'string') {
    title = input.title.trim();
  }
  if (title.length === 0) { fields.title = 'El títol és obligatori.'; }
  let priority = 'medium';
  if (typeof input.priority === 'string') {
    priority = input.priority;
  }
  const allowed = ['low', 'medium', 'high'];
  let ok = false;
  for (let i = 0; i < allowed.length; i += 1) {
    if (allowed[i] === priority) { ok = true; break; }
  }
  if (!ok) { fields.priority = 'La prioritat no és vàlida.'; }
  return { valid: Object.keys(fields).length === 0, fields, data: { title, priority } };
}
```
## repository

```js
// notes.repository.js
export function createNotesRepository(pool) {
  async function create(note) {
    const sql = 'INSERT INTO notes (title, priority) VALUES ($1, $2) RETURNING id, title, priority';
    return (await pool.query(sql, [note.title, note.priority])).rows[0];
  }
  return { create };
}
```
## service

```js
// notes.service.js
import { HttpError } from '../../shared/http-error.js';
import { validateNoteInput } from './note.model.js';
export function createNotesService(repository, bus) {
  async function create(input) {
    const result = validateNoteInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const note = await repository.create(result.data);
    if (bus) { bus.emit('note.created', note); }
    return note;
  }
  return { create };
}
```
## controller, routes y cableado

```js
// notes.controller.js
import { asyncHandler } from '../../shared/async-handler.js';
export function createNotesController(service) {
  async function createHandler(req, res) {
    res.status(201).json({ data: await service.create(req.body) });
  }
  return { create: asyncHandler(createHandler) };
}
```
```js
// notes.routes.js
import { Router } from 'express';
export function createNotesRoutes(controller) {
  const router = Router();
  router.post('/', controller.create);
  return router;
}
```
```js
// notes.module.js
import { createNotesRepository } from './notes.repository.js';
import { createNotesService } from './notes.service.js';
import { createNotesController } from './notes.controller.js';
import { createNotesRoutes } from './notes.routes.js';
export function createNotesModule(pool, bus) {
  const service = createNotesService(createNotesRepository(pool), bus);
  return { router: createNotesRoutes(createNotesController(service)), service };
}
```

En `app.js`: `app.use('/api/notes', createNotesModule(pool, bus).router);` antes de `notFoundHandler` y `errorHandler`.
