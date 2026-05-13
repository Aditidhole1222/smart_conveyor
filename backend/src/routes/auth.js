import { Router } from 'express';
import { body } from 'express-validator';
import { login, register, getProfile, updateProfile, changePassword } from '../controllers/authController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post('/login',
  body('username').notEmpty().trim(),
  body('password').notEmpty(),
  validate,
  login,
);

router.post('/register',
  authenticate, requireAdmin,
  body('username').notEmpty().trim().isLength({ min: 3, max: 50 }),
  body('password').notEmpty().isLength({ min: 6 }),
  body('name').notEmpty().trim(),
  body('email').isEmail().normalizeEmail(),
  validate,
  register,
);

router.get('/profile', authenticate, getProfile);

router.put('/profile',
  authenticate,
  body('name').notEmpty().trim(),
  body('email').isEmail().normalizeEmail(),
  validate,
  updateProfile,
);

router.put('/change-password',
  authenticate,
  body('currentPassword').notEmpty(),
  body('newPassword').notEmpty().isLength({ min: 6 }),
  validate,
  changePassword,
);

export default router;
