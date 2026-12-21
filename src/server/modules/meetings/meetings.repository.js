// Acceso a PostgreSQL de reuniones; cada consulta acepta un client para participar en transacciones.

const MEETING_COLUMNS = 'id, project_id, department_id, objective, reason, context, status, conclusions, decisions, created_at';
const MESSAGE_COLUMNS = 'id, meeting_id, sender_id, body, created_at';

const MEETING_COLUMN_BY_FIELD = {
  objective: 'objective',
  project_id: 'project_id',
  department_id: 'department_id',
  reason: 'reason',
  context: 'context',
};
const MESSAGE_COLUMN_BY_FIELD = {
  body: 'body',
  sender_id: 'sender_id',
};
const TASK_COLUMN_BY_FIELD = {
  title: 'title',
  description: 'description',
  priority: 'priority',
  assignee_id: 'assignee_id',
  department_id: 'department_id',
};

export function createMeetingsRepository(pool) {
  async function transaction(work) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        // shortcut: si el ROLLBACK falla, se propaga el error original; revisar si los fallos de conexión son recurrentes
        console.error('Error controlat en fer ROLLBACK:', rollbackError.message);
      }
      throw error;
    } finally {
      client.release();
    }
  }

  async function insertMeeting(data, client) {
    const query = client || pool;
    const columns = [];
    const placeholders = [];
    const values = [];
    const fields = Object.keys(data);
    for (let i = 0; i < fields.length; i += 1) {
      const key = fields[i];
      if (!Object.prototype.hasOwnProperty.call(MEETING_COLUMN_BY_FIELD, key)) {
        continue;
      }
      columns.push(MEETING_COLUMN_BY_FIELD[key]);
      placeholders.push('$' + columns.length);
      values.push(data[key]);
    }
    const sql = 'INSERT INTO meetings (' + columns.join(', ') + ') VALUES (' + placeholders.join(', ') + ') RETURNING ' + MEETING_COLUMNS;
    return (await query.query(sql, values)).rows[0];
  }

  async function insertParticipant(meetingId, agentId, client) {
    const query = client || pool;
    const sql = 'INSERT INTO meeting_participants (meeting_id, agent_id, previous_status) SELECT $1, id, status FROM agents WHERE id = $2 RETURNING agent_id, previous_status';
    const result = await query.query(sql, [meetingId, agentId]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function updateAgentStatus(agentId, status, client) {
    const query = client || pool;
    await query.query('UPDATE agents SET status = $2, updated_at = now() WHERE id = $1', [agentId, status]);
  }

  async function listMeetings(client) {
    const query = client || pool;
    return (await query.query('SELECT ' + MEETING_COLUMNS + ' FROM meetings ORDER BY id')).rows;
  }

  async function findById(id, client) {
    const query = client || pool;
    const result = await query.query('SELECT ' + MEETING_COLUMNS + ' FROM meetings WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function listParticipants(meetingId, client) {
    const query = client || pool;
    const sql = 'SELECT mp.agent_id, mp.previous_status, a.name AS agent_name FROM meeting_participants mp LEFT JOIN agents a ON a.id = mp.agent_id WHERE mp.meeting_id = $1 ORDER BY mp.agent_id';
    return (await query.query(sql, [meetingId])).rows;
  }

  async function listMessages(meetingId, client) {
    const query = client || pool;
    const sql = 'SELECT ' + MESSAGE_COLUMNS + ' FROM meeting_messages WHERE meeting_id = $1 ORDER BY created_at, id';
    return (await query.query(sql, [meetingId])).rows;
  }

  async function insertMessage(meetingId, data, client) {
    const query = client || pool;
    const columns = ['meeting_id'];
    const placeholders = ['$1'];
    const values = [meetingId];
    const fields = Object.keys(data);
    for (let i = 0; i < fields.length; i += 1) {
      const key = fields[i];
      if (!Object.prototype.hasOwnProperty.call(MESSAGE_COLUMN_BY_FIELD, key)) {
        continue;
      }
      columns.push(MESSAGE_COLUMN_BY_FIELD[key]);
      placeholders.push('$' + columns.length);
      values.push(data[key]);
    }
    const sql = 'INSERT INTO meeting_messages (' + columns.join(', ') + ') VALUES (' + placeholders.join(', ') + ') RETURNING ' + MESSAGE_COLUMNS;
    return (await query.query(sql, values)).rows[0];
  }

  async function close(id, conclusions, decisions, client) {
    const query = client || pool;
    const sql = "UPDATE meetings SET status = 'closed', conclusions = $2, decisions = $3, updated_at = now() WHERE id = $1 AND status = 'open' RETURNING " + MEETING_COLUMNS;
    const result = await query.query(sql, [id, conclusions, decisions]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function listPreviousStatuses(meetingId, client) {
    const query = client || pool;
    const sql = 'SELECT agent_id, previous_status FROM meeting_participants WHERE meeting_id = $1';
    return (await query.query(sql, [meetingId])).rows;
  }

  async function insertTask(meetingId, projectId, data, client) {
    const query = client || pool;
    const columns = ['project_id', 'meeting_id'];
    const placeholders = ['$1', '$2'];
    const values = [projectId, meetingId];
    const fields = Object.keys(data);
    for (let i = 0; i < fields.length; i += 1) {
      const key = fields[i];
      if (!Object.prototype.hasOwnProperty.call(TASK_COLUMN_BY_FIELD, key)) {
        continue;
      }
      columns.push(TASK_COLUMN_BY_FIELD[key]);
      placeholders.push('$' + columns.length);
      values.push(data[key]);
    }
    const sql = 'INSERT INTO tasks (' + columns.join(', ') + ') VALUES (' + placeholders.join(', ') + ') RETURNING *';
    return (await query.query(sql, values)).rows[0];
  }

  async function listTasks(meetingId, client) {
    const query = client || pool;
    return (await query.query('SELECT * FROM tasks WHERE meeting_id = $1 ORDER BY id', [meetingId])).rows;
  }

  return {
    transaction,
    insertMeeting,
    insertParticipant,
    updateAgentStatus,
    listMeetings,
    findById,
    listParticipants,
    listMessages,
    insertMessage,
    close,
    listPreviousStatuses,
    insertTask,
    listTasks,
  };
}
