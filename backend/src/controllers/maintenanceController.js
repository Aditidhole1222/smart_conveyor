import { query } from '../config/database.js';
import { ok, created, noContent, notFound, serverError, paginated } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

export const listLogs = async (req, res) => {
  try {
    const page     = parseInt(req.query.page) || 1;
    const limit    = parseInt(req.query.limit) || 50;
    const offset   = (page - 1) * limit;
    const status   = req.query.status;
    const type     = req.query.type;
    const conveyor = req.query.conveyor;

    const conditions = [];
    const params = [];
    if (status)   { params.push(status);   conditions.push(`m.status   = $${params.length}`); }
    if (type)     { params.push(type);     conditions.push(`m.type     = $${params.length}`); }
    if (conveyor) { params.push(conveyor); conditions.push(`m.conveyor_id = $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query(`SELECT COUNT(*) FROM maintenance_logs m ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, offset);
    const result = await query(
      `SELECT m.*, c.name AS conveyor_name
       FROM maintenance_logs m
       LEFT JOIN conveyors c ON c.id = m.conveyor_id
       ${where}
       ORDER BY m.maintenance_date DESC, m.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );

    paginated(res, result.rows, page, limit, total);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const getLog = async (req, res) => {
  try {
    const result = await query(
      `SELECT m.*, c.name AS conveyor_name FROM maintenance_logs m
       LEFT JOIN conveyors c ON c.id = m.conveyor_id WHERE m.id=$1`,
      [req.params.id],
    );
    if (!result.rows[0]) { 
      notFound(res, 'Maintenance log not found'); 
      return; 
    }
    ok(res, result.rows[0]);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const createLog = async (req, res) => {
  try {
    const { conveyor_id, technician_name, maintenance_date, type, status, remarks } = req.body;
    const result = await query(
      `INSERT INTO maintenance_logs (conveyor_id, technician_name, maintenance_date, type, status, remarks, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [conveyor_id, technician_name, maintenance_date, type || 'Preventive', status || 'Scheduled', remarks, req.user.id],
    );
    if (status === 'Completed') {
      await query('UPDATE conveyors SET last_maintenance=$1 WHERE id=$2', [maintenance_date, conveyor_id]);
    }
    await logActivity(`Maintenance log created for conveyor ${conveyor_id}`, `Conveyor ${conveyor_id}`, req.user.id, req.user.name, 'info');
    created(res, result.rows[0]);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const updateLogStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const result = await query(
      `UPDATE maintenance_logs SET status=$1 ${remarks ? ', remarks=$3' : ''} WHERE id=$2 RETURNING *`,
      remarks ? [status, req.params.id, remarks] : [status, req.params.id],
    );
    if (!result.rows[0]) { 
      notFound(res, 'Maintenance log not found'); 
      return; 
    }
    const log = result.rows[0];
    if (status === 'Completed') {
      await query('UPDATE conveyors SET last_maintenance=$1 WHERE id=$2', [log.maintenance_date, log.conveyor_id]);
    }
    await logActivity(`Maintenance log ${req.params.id} status → ${status}`, `Conveyor ${log.conveyor_id}`, req.user.id, req.user.name, status === 'Completed' ? 'success' : 'info');
    ok(res, log);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const deleteLog = async (req, res) => {
  try {
    const result = await query('DELETE FROM maintenance_logs WHERE id=$1 RETURNING id', [req.params.id]);
    if (!result.rows[0]) { 
      notFound(res, 'Maintenance log not found'); 
      return; 
    }
    await logActivity(`Maintenance log ${req.params.id} deleted`, `Maintenance ${req.params.id}`, req.user.id, req.user.name, 'warning');
    noContent(res);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};
