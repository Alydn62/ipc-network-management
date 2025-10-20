import express from 'express';
import * as backupController from './backup.controller.js';
import { verifyToken, checkRole } from '../../../shared/middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(verifyToken);

// Manual backup for a device (admin only)
router.post('/manual/:deviceId', checkRole(['admin']), backupController.createManualBackup);

// Get backup history for a device
router.get('/history/:deviceId', backupController.getBackupHistory);

// Get all backups
router.get('/all', backupController.getAllBackups);

// Restore a backup (admin only)
router.post('/restore/:backupId', checkRole(['admin']), backupController.restoreBackup);

// Compare two backups
router.get('/compare', backupController.compareBackups);

// Trigger scheduled backup manually (admin only)
router.post('/trigger-scheduled', checkRole(['admin']), backupController.triggerScheduledBackup);

export default router;
