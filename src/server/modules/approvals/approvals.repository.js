// Repositorio de autorizaciones: solo SQL parametrizado y mapeo de filas.

const COLUMNS = 'id, agent_id, project_id, type, action, reason, context, status, resolved_at';

export function createApprovalsRepository(database) {
  async function list(status) {
    if (status) {
      const sql = 'SELECT ' + COLUMNS + ' FROM approvals WHERE status = $1 ORDER BY id DESC';
      return (await database.query(sql, [status])).rows;
    }
    const sql = 'SELECT ' + COLUMNS + ' FROM approvals ORDER BY id DESC';
    return (await database.query(sql)).rows;
  }

  async function findById(id) {
    const sql = 'SELECT ' + COLUMNS + ' FROM approvals WHERE id = $1';
    const result = await database.query(sql, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function create(approval) {
    const sql = 'INSERT INTO approvals (agent_id, project_id, type, action, reason, context, status) '
      + 'VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING ' + COLUMNS;
    const result = await database.query(sql, [
      approval.agent_id,
      approval.project_id,
      approval.type,
      approval.action,
      approval.reason,
      approval.context,
      approval.status,
    ]);
    return result.rows[0];
  }

  async function resolve(id, status) {
    const sql = 'UPDATE approvals SET status = $2, resolved_at = now(), updated_at = now() '
      + "WHERE id = $1 AND status = 'pending' RETURNING " + COLUMNS;
    const result = await database.query(sql, [id, status]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  return { list, findById, create, resolve };
}
