import { query } from '../config/database.js';
import { ok, serverError } from '../utils/response.js';

export const getDashboardStats = async (_req, res) => {
  try {
    const [conveyors, faults, maintenance, activity] = await Promise.all([
      query(`SELECT
               COUNT(*)                                     AS total,
               COUNT(*) FILTER (WHERE status='ON')          AS running,
               COUNT(*) FILTER (WHERE fault_status=TRUE)    AS faulted,
               ROUND(AVG(speed)::numeric, 1)                AS avg_speed,
               ROUND(AVG(temperature)::numeric, 1)          AS avg_temp
             FROM conveyors`),
      query(`SELECT
               COUNT(*)                                           AS total,
               COUNT(*) FILTER (WHERE status='Open')             AS open,
               COUNT(*) FILTER (WHERE status='In Progress')      AS in_progress,
               COUNT(*) FILTER (WHERE severity='Critical')       AS critical
             FROM faults`),
      query(`SELECT
               COUNT(*)                                          AS total,
               COUNT(*) FILTER (WHERE status='Scheduled')       AS scheduled,
               COUNT(*) FILTER (WHERE status='In Progress')     AS in_progress,
               COUNT(*) FILTER (WHERE status='Completed')       AS completed
             FROM maintenance_logs`),
      query(`SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 20`),
    ]);

    ok(res, {
      conveyors:   conveyors.rows[0],
      faults:      faults.rows[0],
      maintenance: maintenance.rows[0],
      recentActivity: activity.rows,
    });
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const getFaultReport = async (req, res) => {
  try {
    const from = req.query.from;
    const to   = req.query.to;

    const params = [];
    let dateFilter = '';
    if (from) { params.push(from); dateFilter += ` AND reported_date >= $${params.length}`; }
    if (to)   { params.push(to);   dateFilter += ` AND reported_date <= $${params.length}`; }

    const [bySeverity, byConveyor, byStatus, timeline] = await Promise.all([
      query(`SELECT severity, COUNT(*) AS count FROM faults WHERE TRUE ${dateFilter} GROUP BY severity`, params),
      query(`SELECT f.conveyor_id, c.name AS conveyor_name, COUNT(*) AS count
             FROM faults f JOIN conveyors c ON c.id=f.conveyor_id
             WHERE TRUE ${dateFilter} GROUP BY f.conveyor_id, c.name ORDER BY count DESC`, params),
      query(`SELECT status, COUNT(*) AS count FROM faults WHERE TRUE ${dateFilter} GROUP BY status`, params),
      query(`SELECT reported_date::text AS date, COUNT(*) AS count FROM faults WHERE TRUE ${dateFilter} GROUP BY reported_date ORDER BY reported_date`, params),
    ]);

    ok(res, { bySeverity: bySeverity.rows, byConveyor: byConveyor.rows, byStatus: byStatus.rows, timeline: timeline.rows });
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const getMaintenanceReport = async (req, res) => {
  try {
    const from = req.query.from;
    const to   = req.query.to;

    const params = [];
    let dateFilter = '';
    if (from) { params.push(from); dateFilter += ` AND maintenance_date >= $${params.length}`; }
    if (to)   { params.push(to);   dateFilter += ` AND maintenance_date <= $${params.length}`; }

    const [byType, byStatus, byConveyor] = await Promise.all([
      query(`SELECT type, COUNT(*) AS count FROM maintenance_logs WHERE TRUE ${dateFilter} GROUP BY type`, params),
      query(`SELECT status, COUNT(*) AS count FROM maintenance_logs WHERE TRUE ${dateFilter} GROUP BY status`, params),
      query(`SELECT m.conveyor_id, c.name AS conveyor_name, COUNT(*) AS count
             FROM maintenance_logs m JOIN conveyors c ON c.id=m.conveyor_id
             WHERE TRUE ${dateFilter} GROUP BY m.conveyor_id, c.name ORDER BY count DESC`, params),
    ]);

    ok(res, { byType: byType.rows, byStatus: byStatus.rows, byConveyor: byConveyor.rows });
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const getActivityReport = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const type  = req.query.type;
    const params = [];
    let where = '';
    if (type) { params.push(type); where = `WHERE type=$${params.length}`; }
    params.push(limit);

    const result = await query(
      `SELECT * FROM activity_logs ${where} ORDER BY created_at DESC LIMIT $${params.length}`,
      params,
    );
    ok(res, result.rows);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};
