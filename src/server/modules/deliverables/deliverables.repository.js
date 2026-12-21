// Acceso a PostgreSQL de documentos y entregables por proyecto.

import { HttpError } from '../../shared/http-error.js';

const DOCUMENT_COLUMNS = 'id, project_id, title, path, kind, status, validated_by, created_at';
const DELIVERABLE_COLUMNS = 'id, project_id, title, description, path, status, created_at';
const DOCUMENT_COLUMN_BY_FIELD = {
  title: 'title',
  path: 'path',
  kind: 'kind',
  status: 'status',
  validatedBy: 'validated_by',
};
const DELIVERABLE_COLUMN_BY_FIELD = {
  title: 'title',
  path: 'path',
  description: 'description',
  status: 'status',
};

export function createDeliverablesRepository(pool) {
  async function run(sql, values) {
    try {
      return await pool.query(sql, values);
    } catch (error) {
      if (error.code === '23503') {
        throw new HttpError(400, 'INVALID_REFERENCE', 'El recurs relacionat no existeix.');
      }
      throw error;
    }
  }

  function buildInsert(table, projectValues, data, columnByField, returning) {
    const fields = Object.keys(data);
    const names = ['project_id'];
    const placeholders = ['$1'];
    const values = [projectValues[0]];
    for (let i = 0; i < fields.length; i += 1) {
      names.push(columnByField[fields[i]]);
      placeholders.push('$' + (i + 2));
      values.push(data[fields[i]]);
    }
    const sql = 'INSERT INTO ' + table + ' (' + names.join(', ') + ') VALUES ('
      + placeholders.join(', ') + ') RETURNING ' + returning;
    return { sql: sql, values: values };
  }

  function buildUpdate(table, data, columnByField, returning) {
    const fields = Object.keys(data);
    const assignments = [];
    const values = [];
    for (let i = 0; i < fields.length; i += 1) {
      assignments.push(columnByField[fields[i]] + ' = $' + (i + 1));
      values.push(data[fields[i]]);
    }
    // El project_id va en el WHERE: un id de otro proyecto no debe modificar la fila.
    const sql = 'UPDATE ' + table + ' SET ' + assignments.join(', ')
      + ', updated_at = now() WHERE id = $' + (fields.length + 1)
      + ' AND project_id = $' + (fields.length + 2) + ' RETURNING ' + returning;
    return { sql: sql, values: values };
  }

  async function projectExists(id) {
    const result = await pool.query('SELECT id FROM projects WHERE id = $1', [id]);
    return result.rows.length > 0;
  }

  // El id del agente de Calidad no es fijo: el seed lo crea con ON CONFLICT DO NOTHING.
  async function findQualityAgentId() {
    const sql = 'SELECT a.id FROM agents a JOIN departments d ON d.id = a.department_id '
      + "WHERE d.name = 'Calidad' AND a.type = 'head' ORDER BY a.id LIMIT 1";
    const result = await pool.query(sql);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0].id;
  }

  async function listDocuments(projectId) {
    const sql = 'SELECT ' + DOCUMENT_COLUMNS + ' FROM documents WHERE project_id = $1'
      + ' ORDER BY created_at DESC, id DESC';
    return (await pool.query(sql, [projectId])).rows;
  }

  async function findDocumentById(id) {
    const result = await pool.query(
      'SELECT ' + DOCUMENT_COLUMNS + ' FROM documents WHERE id = $1', [id]
    );
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function insertDocument(projectId, data) {
    const query = buildInsert('documents', [projectId], data, DOCUMENT_COLUMN_BY_FIELD, DOCUMENT_COLUMNS);
    return (await run(query.sql, query.values)).rows[0];
  }

  async function updateDocument(projectId, id, data) {
    if (Object.keys(data).length === 0) {
      return findDocumentById(id);
    }
    const query = buildUpdate('documents', data, DOCUMENT_COLUMN_BY_FIELD, DOCUMENT_COLUMNS);
    query.values.push(id, projectId);
    const result = await run(query.sql, query.values);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function listDeliverables(projectId) {
    const sql = 'SELECT ' + DELIVERABLE_COLUMNS + ' FROM deliverables WHERE project_id = $1'
      + ' ORDER BY created_at DESC, id DESC';
    return (await pool.query(sql, [projectId])).rows;
  }

  async function findDeliverableById(id) {
    const result = await pool.query(
      'SELECT ' + DELIVERABLE_COLUMNS + ' FROM deliverables WHERE id = $1', [id]
    );
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function insertDeliverable(projectId, data) {
    const query = buildInsert('deliverables', [projectId], data, DELIVERABLE_COLUMN_BY_FIELD, DELIVERABLE_COLUMNS);
    return (await run(query.sql, query.values)).rows[0];
  }

  async function updateDeliverable(projectId, id, data) {
    if (Object.keys(data).length === 0) {
      return findDeliverableById(id);
    }
    const query = buildUpdate('deliverables', data, DELIVERABLE_COLUMN_BY_FIELD, DELIVERABLE_COLUMNS);
    query.values.push(id, projectId);
    const result = await run(query.sql, query.values);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  return {
    projectExists,
    findQualityAgentId,
    listDocuments,
    findDocumentById,
    insertDocument,
    updateDocument,
    listDeliverables,
    findDeliverableById,
    insertDeliverable,
    updateDeliverable,
  };
}
