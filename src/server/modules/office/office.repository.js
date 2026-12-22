const AGENT_COLUMNS = 'a.id, a.name, a.department_id, d.name AS department_name, a.type, a.status';
const ACTIVE_SUBAGENT_COLUMNS = 'DISTINCT a.id, a.name, d.name AS department_name, a.status';

export function createOfficeRepository(pool) {
  async function listDepartments() {
    return (await pool.query('SELECT id, name FROM departments ORDER BY id')).rows;
  }

  async function listAgents() {
    const sql = 'SELECT ' + AGENT_COLUMNS + ' FROM agents a LEFT JOIN departments d ON d.id = a.department_id ORDER BY a.id';
    return (await pool.query(sql)).rows;
  }

  async function listActiveSubagents() {
    // Un subagente está activo mientras tenga alguna tarea todavía no terminada.
    const sql = 'SELECT ' + ACTIVE_SUBAGENT_COLUMNS
      + ' FROM agents a'
      + ' INNER JOIN tasks t ON t.assignee_id = a.id'
      + ' LEFT JOIN departments d ON d.id = a.department_id'
      + " WHERE a.type = 'subagent' AND t.status <> 'hecha'"
      + ' ORDER BY a.id';
    return (await pool.query(sql)).rows;
  }

  async function listProgressByAgent() {
    const sql = 'SELECT assignee_id AS agent_id, COUNT(*) AS total,'
      + " COUNT(*) FILTER (WHERE status = 'hecha') AS hechas"
      + ' FROM tasks WHERE assignee_id IS NOT NULL GROUP BY assignee_id';
    return (await pool.query(sql)).rows;
  }

  return { listDepartments, listAgents, listActiveSubagents, listProgressByAgent };
}
