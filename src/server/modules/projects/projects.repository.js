// Acceso a PostgreSQL de proyectos; el progreso se deriva de las tareas en la propia consulta.

const PROJECT_COLUMNS = 'p.id, p.name, p.description, p.client, p.objectives, p.requirements, p.responsible_department_id, p.client_id, p.plan, p.status';

// shortcut: se excluyen las subtareas directas de una tarea hecha; no se recursa sobre nietos
const PROGRESS_SQL = `COALESCE((
  SELECT ROUND(100.0 * COUNT(*) FILTER (WHERE t.status = 'hecha') / NULLIF(COUNT(*), 0))
  FROM tasks t
  WHERE t.project_id = p.id
    AND (t.parent_task_id IS NULL OR t.parent_task_id NOT IN (
      SELECT d.id FROM tasks d WHERE d.project_id = p.id AND d.status = 'hecha'
    ))
), 0)::int AS progress`;

const SELECT_PROJECT = 'SELECT ' + PROJECT_COLUMNS + ', ' + PROGRESS_SQL + ' FROM projects p';

const COLUMN_BY_FIELD = {
  name: 'name',
  description: 'description',
  client: 'client',
  objectives: 'objectives',
  requirements: 'requirements',
  plan: 'plan',
  status: 'status',
  responsible_department_id: 'responsible_department_id',
  client_id: 'client_id',
};

export function createProjectsRepository(pool) {
  async function list() {
    return (await pool.query(SELECT_PROJECT + ' ORDER BY p.id')).rows;
  }

  async function findById(id) {
    const result = await pool.query(SELECT_PROJECT + ' WHERE p.id = $1', [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function create(data) {
    const fields = Object.keys(data);
    const columns = [];
    const placeholders = [];
    const values = [];
    for (let i = 0; i < fields.length; i += 1) {
      columns.push(COLUMN_BY_FIELD[fields[i]]);
      placeholders.push('$' + (i + 1));
      values.push(data[fields[i]]);
    }
    const sql = 'INSERT INTO projects (' + columns.join(', ') + ') VALUES (' + placeholders.join(', ') + ') RETURNING id';
    const result = await pool.query(sql, values);
    return findById(result.rows[0].id);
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
    const sql = 'UPDATE projects SET ' + assignments.join(', ') + ', updated_at = now() WHERE id = $1 RETURNING id';
    const result = await pool.query(sql, values);
    if (result.rows.length === 0) {
      return null;
    }
    return findById(id);
  }

  return { list, findById, create, update };
}
