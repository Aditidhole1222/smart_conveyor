import bcrypt from 'bcryptjs';
import { query } from '../config/database.js';
import { signToken } from '../utils/jwt.js';
import { ok, created, badRequest, unauthorized, serverError } from '../utils/response.js';
import { logActivity } from '../utils/activityLogger.js';

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const result = await query(
      'SELECT * FROM users WHERE username = $1 AND is_active = TRUE',
      [username],
    );
    const user = result.rows[0];
    if (!user) {
      unauthorized(res, 'Invalid credentials');
      return;
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      unauthorized(res, 'Invalid credentials');
      return;
    }
    const token = signToken({ id: user.id, username: user.username, role: user.role, name: user.name });
    await logActivity(`User ${user.name} logged in`, 'Auth', user.id, user.name, 'success');
    ok(res, {
      token,
      user: { id: user.id, username: user.username, name: user.name, role: user.role, email: user.email, department: user.department },
    });
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const register = async (req, res) => {
  try {
    const { username, password, name, email, role, department } = req.body;
    const exists = await query('SELECT id FROM users WHERE username = $1 OR email = $2', [username, email]);
    if (exists.rows.length > 0) {
      badRequest(res, 'Username or email already in use');
      return;
    }
    const hash = await bcrypt.hash(password, 12);
    const result = await query(
      `INSERT INTO users (username, password_hash, name, email, role, department)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, username, name, email, role, department, created_at`,
      [username, hash, name, email, role || 'Employee', department || null],
    );
    const newUser = result.rows[0];
    await logActivity(`New user registered: ${name}`, 'Auth', newUser.id, newUser.name, 'success');
    created(res, newUser, 'User registered successfully');
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const getProfile = async (req, res) => {
  try {
    const result = await query(
      'SELECT id, username, name, email, role, department, is_active, created_at FROM users WHERE id = $1',
      [req.user.id],
    );
    ok(res, result.rows[0]);
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, email, department } = req.body;
    const result = await query(
      `UPDATE users SET name = $1, email = $2, department = $3
       WHERE id = $4
       RETURNING id, username, name, email, role, department`,
      [name, email, department || null, req.user.id],
    );
    await logActivity('Profile updated', 'User', req.user.id, req.user.name, 'info');
    ok(res, result.rows[0], 'Profile updated');
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const result = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const valid = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!valid) {
      badRequest(res, 'Current password is incorrect');
      return;
    }
    const hash = await bcrypt.hash(newPassword, 12);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);
    await logActivity('Password changed', 'User', req.user.id, req.user.name, 'info');
    ok(res, null, 'Password changed successfully');
  } catch (err) {
    console.error(err);
    serverError(res);
  }
};
