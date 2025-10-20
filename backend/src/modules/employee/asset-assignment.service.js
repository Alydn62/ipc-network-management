import { query } from '../../shared/database/db.js';

/**
 * Assign asset (device) to employee
 * @param {string} employeeId - Employee UUID
 * @param {string} deviceId - Device UUID
 * @param {string} notes - Assignment notes
 * @returns {Promise<Object>} Created assignment
 */
export const assignAsset = async (employeeId, deviceId, notes = null) => {
  try {
    // Check if employee exists (removed is_active check - column doesn't exist)
    const employeeCheck = await query(
      'SELECT id, full_name FROM employees WHERE id = $1',
      [employeeId]
    );

    if (employeeCheck.rows.length === 0) {
      throw new Error('Employee not found');
    }

    // Check if device exists and is active
    const deviceCheck = await query(
      'SELECT id, name FROM devices WHERE id = $1 AND is_active = true',
      [deviceId]
    );

    if (deviceCheck.rows.length === 0) {
      throw new Error('Device not found or inactive');
    }

    // Check if device is already assigned
    const assignmentCheck = await query(
      'SELECT id FROM asset_assignments WHERE device_id = $1 AND status = $2',
      [deviceId, 'assigned']
    );

    if (assignmentCheck.rows.length > 0) {
      throw new Error('Device is already assigned to another employee');
    }

    // Create new assignment
    const result = await query(
      `INSERT INTO asset_assignments
       (employee_id, device_id, notes, status)
       VALUES ($1, $2, $3, 'assigned')
       RETURNING *`,
      [employeeId, deviceId, notes]
    );

    const assignment = result.rows[0];

    // Update device with assigned_employee_id
    await query(
      'UPDATE devices SET assigned_employee_id = $1 WHERE id = $2',
      [employeeId, deviceId]
    );

    return assignment;
  } catch (error) {
    console.error('Assign asset error:', error);
    throw error;
  }
};

/**
 * Get all assets assigned to an employee
 * @param {string} employeeId - Employee UUID
 * @returns {Promise<Array>} List of assigned assets
 */
export const getEmployeeAssets = async (employeeId) => {
  try {
    const result = await query(
      `SELECT aa.*,
              d.name as device_name,
              d.ip_address,
              d.device_type,
              d.location,
              d.status as device_status
       FROM asset_assignments aa
       JOIN devices d ON aa.device_id = d.id
       WHERE aa.employee_id = $1
       ORDER BY aa.assigned_date DESC`,
      [employeeId]
    );

    return result.rows;
  } catch (error) {
    console.error('Get employee assets error:', error);
    throw error;
  }
};

/**
 * Return asset from employee
 * @param {string} assignmentId - Assignment UUID
 * @param {string} notes - Return notes
 * @returns {Promise<Object>} Updated assignment
 */
export const returnAsset = async (assignmentId, notes = null) => {
  try {
    // Get assignment details
    const assignmentResult = await query(
      'SELECT * FROM asset_assignments WHERE id = $1 AND status = $2',
      [assignmentId, 'assigned']
    );

    if (assignmentResult.rows.length === 0) {
      throw new Error('Assignment not found or already returned');
    }

    const assignment = assignmentResult.rows[0];

    // Update assignment status
    const result = await query(
      `UPDATE asset_assignments
       SET status = 'returned',
           returned_date = CURRENT_DATE,
           notes = COALESCE(notes || ' | Return: ' || $1, $1)
       WHERE id = $2
       RETURNING *`,
      [notes, assignmentId]
    );

    // Clear assigned_employee_id from device
    await query(
      'UPDATE devices SET assigned_employee_id = NULL WHERE id = $1',
      [assignment.device_id]
    );

    return result.rows[0];
  } catch (error) {
    console.error('Return asset error:', error);
    throw error;
  }
};

/**
 * Get assignment history for a device
 * @param {string} deviceId - Device UUID
 * @returns {Promise<Array>} Assignment history
 */
export const getAssetHistory = async (deviceId) => {
  try {
    const result = await query(
      `SELECT aa.*,
              e.full_name as employee_name,
              e.email as employee_email
       FROM asset_assignments aa
       JOIN employees e ON aa.employee_id = e.id
       WHERE aa.device_id = $1
       ORDER BY aa.assigned_date DESC`,
      [deviceId]
    );

    return result.rows;
  } catch (error) {
    console.error('Get asset history error:', error);
    throw error;
  }
};

/**
 * Get all current active assignments
 * @returns {Promise<Array>} List of active assignments
 */
export const getCurrentAssignments = async () => {
  try {
    const result = await query(
      `SELECT aa.*,
              e.full_name as employee_name,
              e.email as employee_email,
              e.department_id,
              d.name as device_name,
              d.ip_address,
              d.device_type,
              dept.name as department_name
       FROM asset_assignments aa
       JOIN employees e ON aa.employee_id = e.id
       JOIN devices d ON aa.device_id = d.id
       LEFT JOIN departments dept ON e.department_id = dept.id
       WHERE aa.status = 'assigned'
       ORDER BY aa.assigned_date DESC`
    );

    return result.rows;
  } catch (error) {
    console.error('Get current assignments error:', error);
    throw error;
  }
};

/**
 * Get assignment statistics
 * @returns {Promise<Object>} Assignment stats
 */
export const getAssignmentStats = async () => {
  try {
    // Total assignments
    const totalResult = await query(
      'SELECT COUNT(*) as count FROM asset_assignments WHERE status = $1',
      ['assigned']
    );

    // Total devices
    const devicesResult = await query(
      'SELECT COUNT(*) as count FROM devices WHERE is_active = true'
    );

    // Assigned devices
    const assignedResult = await query(
      'SELECT COUNT(DISTINCT device_id) as count FROM asset_assignments WHERE status = $1',
      ['assigned']
    );

    const totalDevices = parseInt(devicesResult.rows[0].count);
    const assignedDevices = parseInt(assignedResult.rows[0].count);

    return {
      total_assignments: parseInt(totalResult.rows[0].count),
      total_devices: totalDevices,
      assigned_devices: assignedDevices,
      available_devices: totalDevices - assignedDevices,
    };
  } catch (error) {
    console.error('Get assignment stats error:', error);
    throw error;
  }
};

export default {
  assignAsset,
  getEmployeeAssets,
  returnAsset,
  getAssetHistory,
  getCurrentAssignments,
  getAssignmentStats,
};
