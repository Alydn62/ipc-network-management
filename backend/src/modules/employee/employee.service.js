import { query } from '../../shared/database/db.js';

/**
 * Get all employees with optional filters
 * @param {Object} filters - Filter options (name, department, status)
 * @returns {Promise<Array>} List of employees
 */
export const getAllEmployees = async (filters = {}) => {
  try {
    let queryText = `
      SELECT e.*, d.name as department_name
      FROM employees e
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 1;

    if (filters.name) {
      queryText += ` AND e.full_name ILIKE $${paramCount}`;
      params.push(`%${filters.name}%`);
      paramCount++;
    }

    if (filters.department_id) {
      queryText += ` AND e.department_id = $${paramCount}`;
      params.push(filters.department_id);
      paramCount++;
    }

    if (filters.status) {
      queryText += ` AND e.status = $${paramCount}`;
      params.push(filters.status);
      paramCount++;
    }

    // Note: is_active column removed - employees table doesn't have this column

    queryText += ' ORDER BY e.full_name ASC';

    const result = await query(queryText, params);
    return result.rows;
  } catch (error) {
    console.error('Get all employees error:', error);
    throw error;
  }
};

/**
 * Get employee by ID with assigned assets
 * @param {string} employeeId - Employee UUID
 * @returns {Promise<Object>} Employee details
 */
export const getEmployeeById = async (employeeId) => {
  try {
    const employeeResult = await query(
      `SELECT e.*, d.name as department_name
       FROM employees e
       LEFT JOIN departments d ON e.department_id = d.id
       WHERE e.id = $1`,
      [employeeId]
    );

    if (employeeResult.rows.length === 0) {
      throw new Error('Employee not found');
    }

    const employee = employeeResult.rows[0];

    // Get assigned assets
    const assetsResult = await query(
      `SELECT aa.*, d.name as device_name, d.ip_address, d.device_type
       FROM asset_assignments aa
       JOIN devices d ON aa.device_id = d.id
       WHERE aa.employee_id = $1 AND aa.status = 'assigned'
       ORDER BY aa.assigned_date DESC`,
      [employeeId]
    );

    employee.assigned_assets = assetsResult.rows;

    return employee;
  } catch (error) {
    console.error('Get employee by ID error:', error);
    throw error;
  }
};

/**
 * Create new employee
 * @param {Object} data - Employee data
 * @returns {Promise<Object>} Created employee
 */
export const createEmployee = async (data) => {
  try {
    const result = await query(
      `INSERT INTO employees
       (nik, full_name, email, phone, department_id, position, hire_date, status, photo_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        data.nik,
        data.full_name,
        data.email,
        data.phone || null,
        data.department_id || null,
        data.position || null,
        data.hire_date || new Date(),
        data.status || 'active',
        data.photo_url || null,
      ]
    );

    return result.rows[0];
  } catch (error) {
    console.error('Create employee error:', error);
    throw error;
  }
};

/**
 * Update employee
 * @param {string} employeeId - Employee UUID
 * @param {Object} data - Updated data
 * @returns {Promise<Object>} Updated employee
 */
export const updateEmployee = async (employeeId, data) => {
  try {
    const updates = [];
    const params = [];
    let paramCount = 1;

    if (data.full_name !== undefined) {
      updates.push(`full_name = $${paramCount}`);
      params.push(data.full_name);
      paramCount++;
    }

    if (data.email !== undefined) {
      updates.push(`email = $${paramCount}`);
      params.push(data.email);
      paramCount++;
    }

    if (data.phone !== undefined) {
      updates.push(`phone = $${paramCount}`);
      params.push(data.phone);
      paramCount++;
    }

    if (data.department_id !== undefined) {
      updates.push(`department_id = $${paramCount}`);
      params.push(data.department_id);
      paramCount++;
    }

    if (data.position !== undefined) {
      updates.push(`position = $${paramCount}`);
      params.push(data.position);
      paramCount++;
    }

    if (data.status !== undefined) {
      updates.push(`status = $${paramCount}`);
      params.push(data.status);
      paramCount++;
    }

    if (data.photo_url !== undefined) {
      updates.push(`photo_url = $${paramCount}`);
      params.push(data.photo_url);
      paramCount++;
    }

    if (updates.length === 0) {
      throw new Error('No fields to update');
    }

    params.push(employeeId);
    const queryText = `
      UPDATE employees
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await query(queryText, params);

    if (result.rows.length === 0) {
      throw new Error('Employee not found');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Update employee error:', error);
    throw error;
  }
};

/**
 * Delete employee (soft delete)
 * @param {string} employeeId - Employee UUID
 * @returns {Promise<Object>} Success message
 */
export const deleteEmployee = async (employeeId) => {
  try {
    // Check if employee has active asset assignments
    const assetsCheck = await query(
      'SELECT COUNT(*) as count FROM asset_assignments WHERE employee_id = $1 AND status = $2',
      [employeeId, 'assigned']
    );

    if (parseInt(assetsCheck.rows[0].count) > 0) {
      throw new Error('Cannot delete employee with active asset assignments. Please return all assets first.');
    }

    // Note: Using hard delete since is_active column doesn't exist
    const result = await query(
      'DELETE FROM employees WHERE id = $1 RETURNING id',
      [employeeId]
    );

    if (result.rows.length === 0) {
      throw new Error('Employee not found');
    }

    return { message: 'Employee deleted successfully' };
  } catch (error) {
    console.error('Delete employee error:', error);
    throw error;
  }
};

/**
 * Get employee statistics
 * @returns {Promise<Object>} Employee stats
 */
export const getEmployeeStats = async () => {
  try {
    // Total employees (removed is_active filter)
    const totalResult = await query(
      'SELECT COUNT(*) as count FROM employees'
    );

    // Active employees (removed is_active filter)
    const activeResult = await query(
      "SELECT COUNT(*) as count FROM employees WHERE status = 'active'"
    );

    // By department (removed is_active filter)
    const departmentResult = await query(
      `SELECT d.name, COUNT(e.id) as count
       FROM departments d
       LEFT JOIN employees e ON d.id = e.department_id
       GROUP BY d.id, d.name
       ORDER BY count DESC`
    );

    return {
      total: parseInt(totalResult.rows[0].count),
      active: parseInt(activeResult.rows[0].count),
      by_department: departmentResult.rows,
    };
  } catch (error) {
    console.error('Get employee stats error:', error);
    throw error;
  }
};

export default {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
};
