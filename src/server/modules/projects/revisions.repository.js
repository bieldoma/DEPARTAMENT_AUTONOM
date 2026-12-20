// Acceso a PostgreSQL de revisiones: consultas parametrizadas y mapeo de filas planas.

const REVISION_COLUMNS = 'id, project_id, department_id, task_id, prompt, reason, status, version, artifact_path, created_at, updated_at';

const COLUMN_BY_FIELD = {
  prompt: 'prompt',
  reason: 'reason',
  department_id: 'department_id',
  task_id: 'task_id',
  status: 'status',
  version: 'version',
  artifact_path: 'artifact_path',
};

export function createRevisionsRepository(pool) {
  async function listByProject(projectId) {
    const sql = 'SELECT ' + REVISION_COLUMNS + ' FROM revisions WHERE project_id = $1 ORDER BY version, id';
    return (await pool.query(sql, [projectId])).rows;
  }

  async function findById(id) {
    const result = await pool.query('SELECT ' + REVISION_COLUMNS + ' FROM revisions WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  // La versión 1 es la landing original; el primer cambio genera la v2.
  async function nextVersion(projectId) {
    const sql = 'SELECT COALESCE(MAX(version), 1) + 1 AS version FROM revisions WHERE project_id = $1';
    const result = await pool.query(sql, [projectId]);
    return result.rows[0].version;
  }

  async function create(projectId, data) {
    const fields = Object.keys(data);
    const columns = ['project_id'];
    const placeholders = ['$1'];
    const values = [projectId];
    for (let i = 0; i < fields.length; i += 1) {
      columns.push(COLUMN_BY_FIELD[fields[i]]);
      placeholders.push('$' + (i + 2));
      values.push(data[fields[i]]);
    }
    const sql = 'INSERT INTO revisions (' + columns.join(', ') + ') VALUES ('
      + placeholders.join(', ') + ') RETURNING ' + REVISION_COLUMNS;
    return (await pool.query(sql, values)).rows[0];
  }

  async function update(id, data) {
    const fields = Object.keys(data);
    const assignments = [];
    const values = [id];
    for (let i = 0; i < fields.length; i += 1) {
      assignments.push(COLUMN_BY_FIELD[fields[i]] + ' = $' + (i + 2));
      values.push(data[fields[i]]);
    }
    if (assignments.length === 0) {
      return findById(id);
    }
    const sql = 'UPDATE revisions SET ' + assignments.join(', ')
      + ', updated_at = now() WHERE id = $1 RETURNING ' + REVISION_COLUMNS;
    const result = await pool.query(sql, values);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  return { listByProject, findById, nextVersion, create, update };
}
