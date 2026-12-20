// Repositorio de mensajes: solo SQL parametrizado y mapeo de filas, sin reglas de negocio.

const CONVERSATION_COLUMNS = 'id, project_id, kind, title, created_at';
const MESSAGE_COLUMNS = 'id, conversation_id, sender_agent_id, content, created_at';
const EVENT_COLUMNS = 'id, type, agent_id, project_id, task_id, payload, created_at';
const ACTIVITY_LIMIT = 50;

export function createMessagesRepository(database) {
  async function listConversations() {
    const sql = 'SELECT ' + CONVERSATION_COLUMNS + ' FROM conversations ORDER BY id DESC';
    return (await database.query(sql)).rows;
  }

  async function findConversationById(id) {
    const sql = 'SELECT ' + CONVERSATION_COLUMNS + ' FROM conversations WHERE id = $1';
    const result = await database.query(sql, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function createConversation(conversation) {
    const sql = 'INSERT INTO conversations (project_id, kind, title) VALUES ($1, $2, $3) RETURNING ' + CONVERSATION_COLUMNS;
    const result = await database.query(sql, [
      conversation.project_id,
      conversation.kind,
      conversation.title,
    ]);
    return result.rows[0];
  }

  async function listMessages(conversationId) {
    const sql = 'SELECT ' + MESSAGE_COLUMNS + ' FROM messages WHERE conversation_id = $1 ORDER BY created_at, id';
    return (await database.query(sql, [conversationId])).rows;
  }

  async function createMessage(conversationId, message) {
    const sql = 'INSERT INTO messages (conversation_id, sender_agent_id, content) '
      + 'VALUES ($1, $2, $3) RETURNING ' + MESSAGE_COLUMNS;
    const result = await database.query(sql, [
      conversationId,
      message.sender_agent_id,
      message.content,
    ]);
    return result.rows[0];
  }

  async function listActivity() {
    const sql = 'SELECT ' + EVENT_COLUMNS + ' FROM events ORDER BY created_at DESC, id DESC LIMIT $1';
    return (await database.query(sql, [ACTIVITY_LIMIT])).rows;
  }

  return {
    listConversations,
    findConversationById,
    createConversation,
    listMessages,
    createMessage,
    listActivity,
  };
}
