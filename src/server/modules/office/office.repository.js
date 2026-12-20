const AGENT_COLUMNS = 'a.id, a.name, a.department_id, d.name AS department_name, a.type, a.status';

export function createOfficeRepository(pool) {
  async function listDepartments() {
    return (await pool.query('SELECT id, name FROM departments ORDER BY id')).rows;
  }

  async function listAgents() {
    const sql = 'SELECT ' + AGENT_COLUMNS + ' FROM agents a LEFT JOIN departments d ON d.id = a.department_id ORDER BY a.id';
    return (await pool.query(sql)).rows;
  }

  return { listDepartments, listAgents };
}
