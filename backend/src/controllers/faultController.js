import { query } from '../config/database.js';
import { ok, created, noContent, notFound, serverError, paginated } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

export const listFaults = async (req, res) => {
  try {
    const page     = parseInt(req.query.page) || 1;
    const limit    = parseInt(req.query.limit) || 50;
    const offset   = (page - 1) * limit;
    const status   = req.query.status;
    const severity = req.query.severity;
    const conveyor = req.query.conveyor;

    const conditions = [];
    const params = [];
    if (status)   { params.push(status);   conditions.push(`f.status   = $${params.length}`); }
    if (severity) { params.push(severity); conditions.push(`f.severity = $${params.length}`); }
    if (conveyor) { params.push(conveyor); conditions.push(`f.conveyor_id = $${params.length}`); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await query(`SELECT COUNT(*) FROM faults f ${where}`, params);
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, offset);
    const result = await query(
      `SELECT f.*, c.name AS conveyor_name, u.name AS reporter_name
       FROM faults f
       LEFT JOIN conveyors c ON c.id = f.conveyor_id
       LEFT JOIN users u ON u.id = f.reported_by
       ${where}
       ORDER BY f.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );

    paginated(res, result.rows, page, limit, total);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const getFault = async (req, res) => {
  try {
    const result = await query(
      `SELECT f.*, c.name AS conveyor_name FROM faults f
       LEFT JOIN conveyors c ON c.id = f.conveyor_id WHERE f.id = $1`,
      [req.params.id],
    );
    if (!result.rows[0]) { 
      notFound(res, 'Fault not found'); 
      return; 
    }
    ok(res, result.rows[0]);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const createFault = async (req, res) => {
  try {
    const { conveyor_id, fault_type, severity, description } = req.body;
    const result = await query(
      `INSERT INTO faults (conveyor_id, fault_type, severity, description, reported_by)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [conveyor_id, fault_type, severity, description, req.user.id],
    );
    // mark conveyor as faulted
    await query('UPDATE conveyors SET fault_status = TRUE WHERE id = $1', [conveyor_id]);
    await logActivity(`Fault reported on conveyor ${conveyor_id}: ${fault_type}`, `Conveyor ${conveyor_id}`, req.user.id, req.user.name, 'error');
    created(res, result.rows[0]);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const updateFaultStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const resolved_date = status === 'Resolved' ? new Date().toISOString().split('T')[0] : null;

    const result = await query(
      `UPDATE faults SET status=$1, resolved_date=$2 WHERE id=$3 RETURNING *`,
      [status, resolved_date, req.params.id],
    );
    if (!result.rows[0]) { 
      notFound(res, 'Fault not found'); 
      return; 
    }

    const fault = result.rows[0];
    // if resolved, check if conveyor still has open faults
    if (status === 'Resolved') {
      const open = await query(
        `SELECT COUNT(*) FROM faults WHERE conveyor_id=$1 AND status != 'Resolved'`,
        [fault.conveyor_id],
      );
      if (parseInt(open.rows[0].count) === 0) {
        await query('UPDATE conveyors SET fault_status = FALSE WHERE id = $1', [fault.conveyor_id]);
      }
    }
    await logActivity(`Fault ${req.params.id} status → ${status}`, `Fault ${req.params.id}`, req.user.id, req.user.name, status === 'Resolved' ? 'success' : 'info');
    ok(res, fault);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const deleteFault = async (req, res) => {
  try {
    const result = await query('DELETE FROM faults WHERE id=$1 RETURNING conveyor_id', [req.params.id]);
    if (!result.rows[0]) { 
      notFound(res, 'Fault not found'); 
      return; 
    }
    await logActivity(`Fault ${req.params.id} deleted`, `Fault ${req.params.id}`, req.user.id, req.user.name, 'warning');
    noContent(res);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};
