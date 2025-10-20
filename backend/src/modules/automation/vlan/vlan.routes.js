import express from 'express';
import * as vlanController from './vlan.controller.js';
import { verifyToken, checkRole } from '../../../shared/middleware/auth.middleware.js';

const router = express.Router();

// Apply authentication to all routes
router.use(verifyToken);

// Configure VLAN (admin only)
router.post('/configure', checkRole(['admin']), vlanController.configureVLAN);

// Verify VLAN configuration
router.post('/verify', vlanController.verifyVLAN);

// Get VLAN templates
router.get('/templates', vlanController.getTemplates);

export default router;
