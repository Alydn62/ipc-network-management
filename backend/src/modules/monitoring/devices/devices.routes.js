import express from 'express';
import * as devicesController from './devices.controller.js';
import { verifyToken, checkRole } from '../../../shared/middleware/auth.middleware.js';

const router = express.Router();

/**
 * @route   GET /api/devices/stats
 * @desc    Get device statistics
 * @access  Private
 */
router.get('/stats', verifyToken, devicesController.getStats);

/**
 * @route   GET /api/devices
 * @desc    Get all devices with optional filters
 * @access  Private
 * @query   status, device_type, location, search
 */
router.get('/', verifyToken, devicesController.getAll);

/**
 * @route   GET /api/devices/:id
 * @desc    Get device by ID
 * @access  Private
 */
router.get('/:id', verifyToken, devicesController.getById);

/**
 * @route   POST /api/devices
 * @desc    Create new device
 * @access  Private (Admin only)
 */
router.post('/', verifyToken, checkRole(['admin']), devicesController.create);

/**
 * @route   PUT /api/devices/:id
 * @desc    Update device by ID
 * @access  Private (Admin only)
 */
router.put('/:id', verifyToken, checkRole(['admin']), devicesController.update);

/**
 * @route   DELETE /api/devices/:id
 * @desc    Delete device by ID (soft delete)
 * @access  Private (Admin only)
 */
router.delete('/:id', verifyToken, checkRole(['admin']), devicesController.remove);

export default router;
