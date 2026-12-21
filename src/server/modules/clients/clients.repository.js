// Acceso a PostgreSQL de clientes y de su catálogo de servicios.

import { HttpError } from '../../shared/http-error.js';

const CLIENT_COLUMNS = 'id, name, contact, notes, created_at';
const SERVICE_COLUMNS = 'id, name, description, created_at';
const CLIENT_COLUMN_BY_FIELD = { name: 'name', contact: 'contact', notes: 'notes' };
const SERVICE_COLUMN_BY_FIELD = { name: 'name', description: 'description' };

export function createClientsRepository(pool) {
  async function run(sql, values, conflictMessage) {
    try {
      return await pool.query(sql, values);
    } catch (error) {
      if (error.code === '23505') {
        throw new HttpError(409, 'CONFLICT', conflictMessage);
      }
      throw error;
    }
  }

  // Una sola consulta con LEFT JOIN evita N+1 al listar los proyectos de cada cliente.
  async function listClientsWithProjects() {
    const sql = 'SELECT c.id, c.name, c.contact, c.notes, c.created_at, '
      + 'p.id AS project_id, p.name AS project_name, p.status AS project_status '
      + 'FROM clients c LEFT JOIN projects p ON p.client_id = c.id ORDER BY c.id, p.id';
    return (await pool.query(sql)).rows;
  }

  async function findClientById(id) {
    const result = await pool.query('SELECT ' + CLIENT_COLUMNS + ' FROM clients WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function insertClient(data) {
    const fields = Object.keys(data);
    const columns = [];
    const placeholders = [];
    const values = [];
    for (let i = 0; i < fields.length; i += 1) {
      columns.push(CLIENT_COLUMN_BY_FIELD[fields[i]]);
      placeholders.push('$' + (i + 1));
      values.push(data[fields[i]]);
    }
    const sql = 'INSERT INTO clients (' + columns.join(', ') + ') VALUES (' + placeholders.join(', ') + ') RETURNING ' + CLIENT_COLUMNS;
    const result = await run(sql, values, 'Ja existeix un client amb aquest nom.');
    return result.rows[0];
  }

  async function updateClient(id, data) {
    const fields = Object.keys(data);
    const assignments = [];
    const values = [id];
    for (let i = 0; i < fields.length; i += 1) {
      assignments.push(CLIENT_COLUMN_BY_FIELD[fields[i]] + ' = $' + (i + 2));
      values.push(data[fields[i]]);
    }
    if (assignments.length === 0) {
      return findClientById(id);
    }
    const sql = 'UPDATE clients SET ' + assignments.join(', ') + ', updated_at = now() WHERE id = $1 RETURNING ' + CLIENT_COLUMNS;
    const result = await run(sql, values, 'Ja existeix un client amb aquest nom.');
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function listServices() {
    return (await pool.query('SELECT ' + SERVICE_COLUMNS + ' FROM services ORDER BY id')).rows;
  }

  async function findServiceById(id) {
    const result = await pool.query('SELECT ' + SERVICE_COLUMNS + ' FROM services WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  async function insertService(data) {
    const fields = Object.keys(data);
    const columns = [];
    const placeholders = [];
    const values = [];
    for (let i = 0; i < fields.length; i += 1) {
      columns.push(SERVICE_COLUMN_BY_FIELD[fields[i]]);
      placeholders.push('$' + (i + 1));
      values.push(data[fields[i]]);
    }
    const sql = 'INSERT INTO services (' + columns.join(', ') + ') VALUES (' + placeholders.join(', ') + ') RETURNING ' + SERVICE_COLUMNS;
    const result = await run(sql, values, 'Ja existeix un servei amb aquest nom.');
    return result.rows[0];
  }

  async function updateService(id, data) {
    const fields = Object.keys(data);
    const assignments = [];
    const values = [id];
    for (let i = 0; i < fields.length; i += 1) {
      assignments.push(SERVICE_COLUMN_BY_FIELD[fields[i]] + ' = $' + (i + 2));
      values.push(data[fields[i]]);
    }
    if (assignments.length === 0) {
      return findServiceById(id);
    }
    const sql = 'UPDATE services SET ' + assignments.join(', ') + ', updated_at = now() WHERE id = $1 RETURNING ' + SERVICE_COLUMNS;
    const result = await run(sql, values, 'Ja existeix un servei amb aquest nom.');
    if (result.rows.length === 0) {
      return null;
    }
    return result.rows[0];
  }

  return {
    listClientsWithProjects,
    findClientById,
    insertClient,
    updateClient,
    listServices,
    findServiceById,
    insertService,
    updateService,
  };
}
