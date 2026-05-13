import { Router } from 'express';
import { body } from 'express-validator';
import { listFaults, getFault, createFault, updateFaultStatus, deleteFault } from '../controllers/faultController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get('/', listFaults);
router.get('/:id', getFault);

router.post('/',
  body('conveyor_id').notEmpty(),
  body('fault_type').notEmpty().trim(),
  body('severity').isIn(['Low', 'Medium', 'High', 'Critical']),
  validate,
  createFault,
);

router.patch('/:id/status',
  body('status').isIn(['Open', 'In Progress', 'Resolved']),
  validate,
  updateFaultStatus,
);

router.delete('/:id', requireAdmin, deleteFault);

export default router;
