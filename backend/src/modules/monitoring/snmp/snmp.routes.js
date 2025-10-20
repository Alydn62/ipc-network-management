import express from 'express';
import * as snmpController from './snmp.controller.js';
import { verifyToken } from '../../../shared/middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// POST /api/snmp/poll/:deviceId - Manual poll single device
router.post('/poll/:deviceId', snmpController.pollDevice);

// POST /api/snmp/poll-all - Poll all devices
router.post('/poll-all', snmpController.pollAll);

// GET /api/snmp/metrics/:deviceId - Get device metrics history
router.get('/metrics/:deviceId', snmpController.getMetrics);

// GET /api/snmp/metrics/:deviceId/latest - Get latest metrics
router.get('/metrics/:deviceId/latest', snmpController.getLatestMetrics);

// GET /api/snmp/errors - Get recent SNMP errors
router.get('/errors', snmpController.getErrors);

export default router;
