import { validationResult } from 'express-validator';
import { badRequest } from '../utils/response.js';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    badRequest(res, errors.array().map((e) => e.msg).join(', '));
    return;
  }
  next();
};
