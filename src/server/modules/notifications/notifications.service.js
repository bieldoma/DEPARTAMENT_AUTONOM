// Servicio de notificaciones: registra los avisos que emite el bus y gestiona su lectura.

import { HttpError } from '../../shared/http-error.js';
import { parseId } from '../../shared/validate.js';
import { mapNotification, notificationForEvent, validateUnreadFilter } from './notification.model.js';

export function createNotificationsService(repository) {
  function onRecordError(error) {
    // Un aviso no puede hacer fallar la acción que lo originó.
    console.error('No s\'ha pogut desar la notificació:', error.message);
    return null;
  }

  async function recordEvent(message) {
    const data = notificationForEvent(message);
    if (data === null) {
      return null;
    }
    try {
      return mapNotification(await repository.create(data));
    } catch (error) {
      return onRecordError(error);
    }
  }

  async function list(rawUnread) {
    const result = validateUnreadFilter(rawUnread);
    if (!result.valid) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'Les dades no són vàlides.', result.fields);
    }
    const rows = await repository.list(result.unread);
    const notifications = [];
    for (let i = 0; i < rows.length; i += 1) {
      notifications.push(mapNotification(rows[i]));
    }
    return notifications;
  }

  async function markRead(rawId) {
    const id = parseId(rawId);
    if (id === null) {
      throw new HttpError(400, 'VALIDATION_ERROR', "L'identificador no és vàlid.");
    }
    const row = await repository.markRead(id);
    if (row !== null) {
      return mapNotification(row);
    }
    if ((await repository.findById(id)) === null) {
      throw new HttpError(404, 'NOT_FOUND', 'La notificació no existeix.');
    }
    throw new HttpError(409, 'CONFLICT', 'La notificació ja està llegida.');
  }

  return { recordEvent, list, markRead };
}
