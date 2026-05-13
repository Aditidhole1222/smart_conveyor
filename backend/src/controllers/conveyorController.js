import { query } from '../config/database.js';
import { ok, created, noContent, notFound, serverError, paginated } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

export const listConveyors = async (req, res) => {
  try {
    const page  = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;
    const status = req.query.status;

    let whereClause = '';
    const params = [];
    if (status && ['ON', 'OFF'].includes(status)) {
      whereClause = 'WHERE status = $1';
      params.push(status);
    }

    const countResult = await query(`SELECT COUNT(*) FROM conveyors ${whereClause}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, offset);
    const result = await query(
      `SELECT * FROM conveyors ${whereClause} ORDER BY id LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );

    paginated(res, result.rows, page, limit, total);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const getConveyor = async (req, res) => {
  try {
    const result = await query('SELECT * FROM conveyors WHERE id = $1', [req.params.id]);
    if (!result.rows[0]) { 
      notFound(res, 'Conveyor not found'); 
      return; 
    }
    ok(res, result.rows[0]);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const createConveyor = async (req, res) => {
  try {
    const { id, name, location, status, speed, temperature, last_maintenance } = req.body;
    const result = await query(
      `INSERT INTO conveyors (id, name, location, status, speed, temperature, last_maintenance)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [id, name, location, status || 'OFF', speed || 0, temperature || 25, last_maintenance || null],
    );
    await logActivity(`Conveyor ${id} created`, `Conveyor ${id}`, req.user.id, req.user.name, 'success');
    created(res, result.rows[0]);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const updateConveyor = async (req, res) => {
  try {
    const { name, location, status, speed, temperature, last_maintenance } = req.body;
    const result = await query(
      `UPDATE conveyors SET name=$1, location=$2, status=$3, speed=$4, temperature=$5, last_maintenance=$6
       WHERE id=$7 RETURNING *`,
      [name, location, status, speed, temperature, last_maintenance, req.params.id],
    );
    if (!result.rows[0]) { 
      notFound(res, 'Conveyor not found'); 
      return; 
    }
    await logActivity(`Conveyor ${req.params.id} updated`, `Conveyor ${req.params.id}`, req.user.id, req.user.name, 'info');
    ok(res, result.rows[0]);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const toggleConveyor = async (req, res) => {
  try {
    const current = await query('SELECT status FROM conveyors WHERE id = $1', [req.params.id]);
    if (!current.rows[0]) { 
      notFound(res, 'Conveyor not found'); 
      return; 
    }
    const newStatus = current.rows[0].status === 'ON' ? 'OFF' : 'ON';
    const speed = newStatus === 'OFF' ? 0 : undefined;
    const result = await query(
      `UPDATE conveyors SET status=$1 ${speed !== undefined ? ', speed=0' : ''} WHERE id=$2 RETURNING *`,
      [newStatus, req.params.id],
    );
    await logActivity(`Conveyor ${req.params.id} turned ${newStatus}`, `Conveyor ${req.params.id}`, req.user.id, req.user.name, newStatus === 'ON' ? 'success' : 'warning');
    ok(res, result.rows[0]);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const deleteConveyor = async (req, res) => {
  try {
    const result = await query('DELETE FROM conveyors WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rows[0]) { 
      notFound(res, 'Conveyor not found'); 
      return; 
    }
    await logActivity(`Conveyor ${req.params.id} deleted`, `Conveyor ${req.params.id}`, req.user.id, req.user.name, 'warning');
    noContent(res);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};
