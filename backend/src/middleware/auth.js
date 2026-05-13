import { verifyToken } from '../utils/jwt.js';
import { unauthorized, forbidden } from '../utils/response.js';

export const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    unauthorized(res);
    return;
  }
  try {
    req.user = verifyToken(header.slice(7));
    next();
  } catch {
    unauthorized(res, 'Invalid or expired token');
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'Admin') {
    forbidden(res, 'Admin access required');
    return;
  }
  next();
};
