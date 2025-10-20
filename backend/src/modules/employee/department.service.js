import { query } from '../../shared/database/db.js';

/**
 * Get all departments
 * @returns {Promise<Array>} List of departments
 */
export const getAllDepartments = async () => {
  try {
    const result = await query(
      `SELECT d.*,
              COUNT(e.id) as employee_count
       FROM departments d
       LEFT JOIN employees e ON d.id = e.department_id
       GROUP BY d.id
       ORDER BY d.name ASC`
    );

    return result.rows;
  } catch (error) {
    console.error('Get all departments error:', error);
    throw error;
  }
};

/**
 * Get department by ID with employee count
 * @param {string} departmentId - Department UUID
 * @returns {Promise<Object>} Department details
 */
export const getDepartmentById = async (departmentId) => {
  try {
    const departmentResult = await query(
      `SELECT d.*,
              COUNT(e.id) as employee_count
       FROM departments d
       LEFT JOIN employees e ON d.id = e.department_id
       WHERE d.id = $1
       GROUP BY d.id`,
      [departmentId]
    );

    if (departmentResult.rows.length === 0) {
      throw new Error('Department not found');
    }

    const department = departmentResult.rows[0];

    // Get employees in this department (removed is_active filter)
    const employeesResult = await query(
      `SELECT id, full_name, email, position, status
       FROM employees
       WHERE department_id = $1
       ORDER BY full_name ASC`,
      [departmentId]
    );

    department.employees = employeesResult.rows;

    return department;
  } catch (error) {
    console.error('Get department by ID error:', error);
    throw error;
  }
};

/**
 * Create new department
 * @param {Object} data - Department data
 * @returns {Promise<Object>} Created department
 */
export const createDepartment = async (data) => {
  try {
    // Check if department with same name exists
    const existingResult = await query(
      'SELECT id FROM departments WHERE name = $1',
      [data.name]
    );

    if (existingResult.rows.length > 0) {
      throw new Error('Department with this name already exists');
    }

    const result = await query(
      `INSERT INTO departments (name, description, manager_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [
        data.name,
        data.description || null,
        data.manager_id || null,
      ]
    );

    return result.rows[0];
  } catch (error) {
    console.error('Create department error:', error);
    throw error;
  }
};

/**
 * Update department
 * @param {string} departmentId - Department UUID
 * @param {Object} data - Updated data
 * @returns {Promise<Object>} Updated department
 */
export const updateDepartment = async (departmentId, data) => {
  try {
    const updates = [];
    const params = [];
    let paramCount = 1;

    if (data.name !== undefined) {
      // Check if new name conflicts with existing department (removed is_active filter)
      const existingResult = await query(
        'SELECT id FROM departments WHERE name = $1 AND id != $2',
        [data.name, departmentId]
      );

      if (existingResult.rows.length > 0) {
        throw new Error('Department with this name already exists');
      }

      updates.push(`name = $${paramCount}`);
      params.push(data.name);
      paramCount++;
    }

    if (data.description !== undefined) {
      updates.push(`description = $${paramCount}`);
      params.push(data.description);
      paramCount++;
    }

    if (data.manager_id !== undefined) {
      updates.push(`manager_id = $${paramCount}`);
      params.push(data.manager_id);
      paramCount++;
    }

    if (updates.length === 0) {
      throw new Error('No fields to update');
    }

    params.push(departmentId);
    const queryText = `
      UPDATE departments
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await query(queryText, params);

    if (result.rows.length === 0) {
      throw new Error('Department not found');
    }

    return result.rows[0];
  } catch (error) {
    console.error('Update department error:', error);
    throw error;
  }
};

/**
 * Delete department (soft delete)
 * @param {string} departmentId - Department UUID
 * @returns {Promise<Object>} Success message
 */
export const deleteDepartment = async (departmentId) => {
  try {
    // Check if department has employees (removed is_active filter)
    const employeesCheck = await query(
      'SELECT COUNT(*) as count FROM employees WHERE department_id = $1',
      [departmentId]
    );

    if (parseInt(employeesCheck.rows[0].count) > 0) {
      throw new Error('Cannot delete department with employees. Please reassign employees first.');
    }

    // Hard delete since is_active column doesn't exist
    const result = await query(
      'DELETE FROM departments WHERE id = $1 RETURNING id',
      [departmentId]
    );

    if (result.rows.length === 0) {
      throw new Error('Department not found');
    }

    return { message: 'Department deleted successfully' };
  } catch (error) {
    console.error('Delete department error:', error);
    throw error;
  }
};

export default {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
