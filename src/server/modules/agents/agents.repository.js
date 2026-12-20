const BASE_COLUMNS = 'id, name, department_id, type, specialty, responsibilities, status';
const JOINED_COLUMNS = 'a.id, a.name, a.department_id, d.name AS department_name, a.type, a.specialty, a.responsibilities, a.status';

export function createAgentsRepository(pool) {
  async function list() {
    const sql = 'SELECT ' + JOINED_COLUMNS + ' FROM agents a LEFT JOIN departments d ON d.id = a.department_id ORDER BY a.id';
    return (await pool.query(sql)).rows;
  }

  async function findById(id) {
    const sql = 'SELECT ' + JOINED_COLUMNS + ' FROM agents a LEFT JOIN departments d ON d.id = a.department_id WHERE a.id = $1';
    const result = await pool.query(sql, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function listDepartments() {
    return (await pool.query('SELECT id, name FROM departments ORDER BY id')).rows;
  }

  async function updateStatus(id, status) {
    const sql = 'UPDATE agents SET status = $2, updated_at = now() WHERE id = $1 RETURNING ' + BASE_COLUMNS;
    const result = await pool.query(sql, [id, status]);
    if (result.rows.length === 0) {
      return null;
    }
    return findById(id);
  }

  async function insertDepartment(name) {
    await pool.query('INSERT INTO departments (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [name]);
  }

  async function insertAgent(agent) {
    const sql = 'INSERT INTO agents (department_id, name, type, specialty, responsibilities) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (name) DO NOTHING';
    await pool.query(sql, [agent.departmentId, agent.name, agent.type, agent.specialty, agent.responsibilities]);
  }

  return { list, findById, listDepartments, updateStatus, insertDepartment, insertAgent };
}
