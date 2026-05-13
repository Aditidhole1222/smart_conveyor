import jwt from 'jsonwebtoken';

const SECRET  = process.env.JWT_SECRET     || 'changeme_in_production';
const EXPIRES = process.env.JWT_EXPIRES_IN || '24h';

export const signToken = (payload) =>
  jwt.sign(payload, SECRET, { expiresIn: EXPIRES });

export const verifyToken = (token) =>
  jwt.verify(token, SECRET);
