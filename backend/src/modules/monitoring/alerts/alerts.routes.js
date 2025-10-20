import express from 'express';
import * as alertsController from './alerts.controller.js';
import { verifyToken, checkRole } from '../../../shared/middleware/auth.middleware.js';

const router = express.Router();

router.use(verifyToken);

router.get('/active', alertsController.getActiveAlerts);
router.get('/history', alertsController.getAlertHistory);
router.post('/:id/acknowledge', alertsController.acknowledgeAlert);
router.get('/rules', alertsController.getAlertRules);
router.post('/rules', checkRole(['admin']), alertsController.createAlertRule);
router.put('/rules/:id', checkRole(['admin']), alertsController.updateAlertRule);
router.delete('/rules/:id', checkRole(['admin']), alertsController.deleteAlertRule);

export default router;
