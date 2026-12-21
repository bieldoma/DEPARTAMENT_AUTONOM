// Repositorio de notificaciones: solo SQL parametrizado y mapeo de filas.

const COLUMNS = 'id, kind, title, detail, project_id, agent_id, task_id, is_read, read_at, created_at';
const LIST_LIMIT = 100;

export function createNotificationsRepository(database) {
  async function create(notification) {
    const sql = 'INSERT INTO notifications (kind, title, detail, project_id, agent_id, task_id) '
      + 'VALUES ($1, $2, $3, $4, $5, $6) RETURNING ' + COLUMNS;
    const result = await database.query(sql, [
      notification.kind,
      notification.title,
      notification.detail,
      notification.projectId,
      notification.agentId,
      notification.taskId,
    ]);
    return result.rows[0];
  }

  async function list(unread) {
    let filter = '';
    if (unread) {
      filter = ' WHERE is_read = false';
    }
    const sql = 'SELECT ' + COLUMNS + ' FROM notifications' + filter
      + ' ORDER BY created_at DESC, id DESC LIMIT $1';
    return (await database.query(sql, [LIST_LIMIT])).rows;
  }

  async function findById(id) {
    const sql = 'SELECT ' + COLUMNS + ' FROM notifications WHERE id = $1';
    const result = await database.query(sql, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function markRead(id) {
    const sql = 'UPDATE notifications SET is_read = true, read_at = now() '
      + 'WHERE id = $1 AND is_read = false RETURNING ' + COLUMNS;
    const result = await database.query(sql, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  return { create, list, findById, markRead };
}
