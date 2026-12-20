// Acceso a PostgreSQL de tareas: consultas parametrizadas y mapeo de filas planas.

const TASK_COLUMNS = 'id, project_id, parent_task_id, department_id, assignee_id, title, description, priority, status, depends_on, requested_by, executed_by, validated_by, validated_by_name, result';

const COLUMN_BY_FIELD = {
  title: 'title',
  description: 'description',
  parent_task_id: 'parent_task_id',
  depends_on: 'depends_on',
  priority: 'priority',
  status: 'status',
  assignee_id: 'assignee_id',
  department_id: 'department_id',
  requested_by: 'requested_by',
  executed_by: 'executed_by',
  validated_by_name: 'validated_by_name',
  result: 'result',
};

export function createTasksRepository(pool) {
  async function listByProject(projectId) {
    const sql = 'SELECT ' + TASK_COLUMNS + ' FROM tasks WHERE project_id = $1 ORDER BY id';
    return (await pool.query(sql, [projectId])).rows;
  }

  async function findById(id) {
    const result = await pool.query('SELECT ' + TASK_COLUMNS + ' FROM tasks WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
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
    const sql = 'INSERT INTO tasks (' + columns.join(', ') + ') VALUES (' + placeholders.join(', ') + ') RETURNING ' + TASK_COLUMNS;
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
    const sql = 'UPDATE tasks SET ' + assignments.join(', ') + ', updated_at = now() WHERE id = $1 RETURNING ' + TASK_COLUMNS;
    const result = await pool.query(sql, values);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function remove(id) {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING ' + TASK_COLUMNS, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  return { listByProject, findById, create, update, remove };
}
