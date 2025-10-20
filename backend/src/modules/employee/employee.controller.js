import * as employeeService from './employee.service.js';
import * as departmentService from './department.service.js';
import * as assetService from './asset-assignment.service.js';

// ==================== EMPLOYEE CONTROLLERS ====================

export const getAllEmployees = async (req, res) => {
  console.log('=== getAllEmployees START ===');
  console.log('Query params:', req.query);
  try {
    const employees = await employeeService.getAllEmployees(req.query);
    console.log('=== getAllEmployees SUCCESS: ', employees.length, 'employees ===');
    res.json({
      success: true,
      data: employees,
      count: employees.length,
    });
  } catch (error) {
    console.error('=== getAllEmployees ERROR ===');
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getEmployeeById = async (req, res) => {
  console.log('=== getEmployeeById START ===');
  console.log('Employee ID:', req.params.id);
  try {
    const { id } = req.params;
    const employee = await employeeService.getEmployeeById(id);
    console.log('=== getEmployeeById SUCCESS ===');
    res.json({
      success: true,
      data: employee,
    });
  } catch (error) {
    console.error('=== getEmployeeById ERROR ===');
    console.error(error);
    const status = error.message.includes('not found') ? 404 : 500;
    res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

export const createEmployee = async (req, res) => {
  try {
    // Validation
    if (!req.body.full_name || !req.body.email) {
      return res.status(400).json({
        success: false,
        message: 'Full name and email are required',
      });
    }

    const employee = await employeeService.createEmployee(req.body);
    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: employee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await employeeService.updateEmployee(id, req.body);
    res.json({
      success: true,
      message: 'Employee updated successfully',
      data: employee,
    });
  } catch (error) {
    const status = error.message.includes('not found') ? 404 : 500;
    res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await employeeService.deleteEmployee(id);
    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    const status = error.message.includes('not found') ? 404 : 500;
    res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

export const getEmployeeStats = async (req, res) => {
  console.log('=== getEmployeeStats START ===');
  try {
    const stats = await employeeService.getEmployeeStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==================== DEPARTMENT CONTROLLERS ====================

export const getAllDepartments = async (req, res) => {
  console.log('=== getAllDepartments START ===');
  try {
    const departments = await departmentService.getAllDepartments();
    console.log('=== getAllDepartments SUCCESS:', departments.length, 'departments ===');
    res.json({
      success: true,
      data: departments,
      count: departments.length,
    });
  } catch (error) {
    console.error('=== getAllDepartments ERROR ===');
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const department = await departmentService.getDepartmentById(id);
    res.json({
      success: true,
      data: department,
    });
  } catch (error) {
    const status = error.message.includes('not found') ? 404 : 500;
    res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

export const createDepartment = async (req, res) => {
  try {
    // Validation
    if (!req.body.name) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required',
      });
    }

    const department = await departmentService.createDepartment(req.body);
    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const department = await departmentService.updateDepartment(id, req.body);
    res.json({
      success: true,
      message: 'Department updated successfully',
      data: department,
    });
  } catch (error) {
    const status = error.message.includes('not found') ? 404 : 500;
    res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await departmentService.deleteDepartment(id);
    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    const status = error.message.includes('not found') ? 404 : 500;
    res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

// ==================== ASSET ASSIGNMENT CONTROLLERS ====================

export const assignAsset = async (req, res) => {
  try {
    const { id: employeeId } = req.params;
    const { device_id, notes } = req.body;

    // Validation
    if (!device_id) {
      return res.status(400).json({
        success: false,
        message: 'Device ID is required',
      });
    }

    const assignment = await assetService.assignAsset(employeeId, device_id, notes);
    res.status(201).json({
      success: true,
      message: 'Asset assigned successfully',
      data: assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getEmployeeAssets = async (req, res) => {
  try {
    const { id } = req.params;
    const assets = await assetService.getEmployeeAssets(id);
    res.json({
      success: true,
      data: assets,
      count: assets.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const returnAsset = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { notes } = req.body;

    const assignment = await assetService.returnAsset(assignmentId, notes);
    res.json({
      success: true,
      message: 'Asset returned successfully',
      data: assignment,
    });
  } catch (error) {
    const status = error.message.includes('not found') ? 404 : 500;
    res.status(status).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAssetHistory = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const history = await assetService.getAssetHistory(deviceId);
    res.json({
      success: true,
      data: history,
      count: history.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getCurrentAssignments = async (req, res) => {
  try {
    const assignments = await assetService.getCurrentAssignments();
    res.json({
      success: true,
      data: assignments,
      count: assignments.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAssignmentStats = async (req, res) => {
  try {
    const stats = await assetService.getAssignmentStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
