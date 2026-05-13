import { Router } from 'express';
import { body } from 'express-validator';
import { listLogs, getLog, createLog, updateLogStatus, deleteLog } from '../controllers/maintenanceController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(authenticate);

router.get('/', listLogs);
router.get('/:id', getLog);

router.post('/',
  requireAdmin,
  body('conveyor_id').notEmpty(),
  body('technician_name').notEmpty().trim(),
  body('maintenance_date').isDate(),
  body('type').isIn(['Preventive', 'Corrective', 'Emergency']),
  validate,
  createLog,
);

router.patch('/:id/status',
  requireAdmin,
  body('status').isIn(['Scheduled', 'In Progress', 'Completed']),
  validate,
  updateLogStatus,
);

router.delete('/:id', requireAdmin, deleteLog);

export default router;
