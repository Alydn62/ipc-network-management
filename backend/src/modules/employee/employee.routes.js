import express from 'express';
import * as employeeController from './employee.controller.js';
import { verifyToken, checkRole } from '../../shared/middleware/auth.middleware.js';

const router = express.Router();

// Apply authentication to all routes
router.use(verifyToken);

// ==================== DEPARTMENT ROUTES ====================
// Note: Department routes must come BEFORE /:id routes to avoid route conflicts

// Get all departments
router.get('/departments', employeeController.getAllDepartments);

// Get department by ID
router.get('/departments/:id', employeeController.getDepartmentById);

// Create department (admin only)
router.post('/departments', checkRole(['admin']), employeeController.createDepartment);

// Update department (admin only)
router.put('/departments/:id', checkRole(['admin']), employeeController.updateDepartment);

// Delete department (admin only)
router.delete('/departments/:id', checkRole(['admin']), employeeController.deleteDepartment);

// ==================== ASSET ASSIGNMENT ROUTES ====================
// Note: Assignment routes must come BEFORE /:id routes to avoid route conflicts

// Get current assignments
router.get('/assignments/current', employeeController.getCurrentAssignments);

// Get assignment statistics
router.get('/assignments/stats', employeeController.getAssignmentStats);

// Return asset (admin only)
router.post('/assets/:assignmentId/return', checkRole(['admin']), employeeController.returnAsset);

// Get asset assignment history
router.get('/assets/:deviceId/history', employeeController.getAssetHistory);

// ==================== EMPLOYEE ROUTES ====================

// Get all employees (with optional filters)
router.get('/', employeeController.getAllEmployees);

// Get employee statistics
router.get('/stats', employeeController.getEmployeeStats);

// Get employee by ID
router.get('/:id', employeeController.getEmployeeById);

// Get employee's assigned assets
router.get('/:id/assets', employeeController.getEmployeeAssets);

// Create employee (admin only)
router.post('/', checkRole(['admin']), employeeController.createEmployee);

// Update employee (admin only)
router.put('/:id', checkRole(['admin']), employeeController.updateEmployee);

// Delete employee (admin only)
router.delete('/:id', checkRole(['admin']), employeeController.deleteEmployee);

// Assign asset to employee (admin only)
router.post('/:id/assign-asset', checkRole(['admin']), employeeController.assignAsset);

export default router;
