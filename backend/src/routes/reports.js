import { Router } from 'express';
import { getDashboardStats, getFaultReport, getMaintenanceReport, getActivityReport } from '../controllers/reportController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/dashboard',   getDashboardStats);
router.get('/faults',      getFaultReport);
router.get('/maintenance', getMaintenanceReport);
router.get('/activity',    getActivityReport);

export default router;
