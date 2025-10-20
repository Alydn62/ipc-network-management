import express from 'express';
import * as userAccessController from './user-access.controller.js';
import { verifyToken, checkRole } from '../../../shared/middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(verifyToken);
router.use(checkRole(['admin']));

// Create single user
router.post('/create', userAccessController.createUser);

// Delete user
router.post('/delete', userAccessController.deleteUser);

// Bulk create users from CSV
router.post(
  '/bulk-create',
  userAccessController.uploadCSV,
  userAccessController.bulkCreateUsers
);

// Verify user exists
router.post('/verify', userAccessController.verifyUser);

export default router;
