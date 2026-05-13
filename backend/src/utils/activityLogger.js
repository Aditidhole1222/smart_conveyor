import { query } from '../config/database.js';

export async function logActivity(action, entity, userId, userName, type = 'info') {
  await query(
    `INSERT INTO activity_logs (action, entity, user_id, user_name, type)
     VALUES ($1, $2, $3, $4, $5)`,
    [action, entity, userId, userName, type],
  );
}
