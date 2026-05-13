import { Router } from 'express';
import { body } from 'express-validator';
import {
  listConveyors, getConveyor, createConveyor,
  updateConveyor, toggleConveyor, deleteConveyor,
} from '../controllers/conveyorController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get('/', listConveyors);
router.get('/:id', getConveyor);

router.post('/',
  requireAdmin,
  body('id').notEmpty().trim().matches(/^C\d{3}$/),
  body('name').notEmpty().trim(),
  body('location').notEmpty().trim(),
  validate,
  createConveyor,
);

router.put('/:id',
  requireAdmin,
  body('name').notEmpty().trim(),
  body('location').notEmpty().trim(),
  validate,
  updateConveyor,
);

router.patch('/:id/toggle', requireAdmin, toggleConveyor);

router.delete('/:id', requireAdmin, deleteConveyor);

export default router;
