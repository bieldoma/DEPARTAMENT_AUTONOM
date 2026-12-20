// Servicio de diseño: guarda brandbooks y diseños como documentos del proyecto en storage/.

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';

const projectsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../storage/projects');
const TYPES = ['brand', 'design'];
const SAFE_NAME = /^[A-Za-z0-9._-]+$/;

function validateDocumentInput(input) {
  const fields = {};
  const data = { type: '', fileName: 'DESIGN.md', content: '' };
  if (typeof input !== 'object' || input === null) {
    return { valid: false, fields: { body: 'El cos no és vàlid.' }, data };
  }
  if (typeof input.type === 'string') {
    data.type = input.type.trim();
  }
  let typeOk = false;
  for (let i = 0; i < TYPES.length; i += 1) {
    if (TYPES[i] === data.type) {
      typeOk = true;
    }
  }
  if (!typeOk) {
    fields.type = 'El tipus de document no és vàlid.';
  }
  if (Object.prototype.hasOwnProperty.call(input, 'fileName')) {
    if (typeof input.fileName === 'string') {
      const name = input.fileName.trim();
      if (name !== '.' && name !== '..' && SAFE_NAME.test(name)) {
        data.fileName = name;
      } else {
        fields.fileName = 'El nom del fitxer no és vàlid.';
      }
    } else {
      fields.fileName = 'El nom del fitxer no és vàlid.';
    }
  }
  if (typeof input.content === 'string' && input.content.trim().length > 0) {
    data.content = input.content;
  } else {
    fields.content = 'El contingut és obligatori.';
  }
  return { valid: Object.keys(fields).length === 0, fields, data };
}

export function createDesignService(projectsService) {
  async function register(rawId, input) {
    const projectId = parseId(rawId);
    if (projectId === null) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'identificador no és vàlid.");
    }
    await projectsService.getById(projectId);
    const result = validateDocumentInput(input);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const directory = path.join(projectsDir, String(projectId), result.data.type);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, result.data.fileName), result.data.content, 'utf8');
    return {
      projectId,
      type: result.data.type,
      fileName: result.data.fileName,
      path: 'storage/projects/' + projectId + '/' + result.data.type + '/' + result.data.fileName,
    };
  }

  return { register };
}
