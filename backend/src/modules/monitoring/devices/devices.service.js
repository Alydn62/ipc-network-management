import { query } from '../../../shared/database/db.js';

/**
 * Validate IP address format
 * @param {string} ip - IP address
 * @returns {boolean} True if valid
 */
const isValidIP = (ip) => {
  const ipPattern = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return ipPattern.test(ip);
};

/**
 * Get all devices with optional filters
 * @param {Object} filters - Filter options (status, device_type, location, search)
 * @returns {Promise<Array>} List of devices
 */
export const getAllDevices = async (filters = {}) => {
  try {
    let queryText = `
      SELECT
        d.id,
        d.name,
        d.ip_address,
        d.device_type,
        d.location,
        d.status,
        d.snmp_community,
        d.description,
        d.last_poll_time,
        d.is_active,
        d.created_at,
        d.updated_at,
        e.id as employee_id,
        e.full_name as employee_name,
        e.position as employee_position
      FROM devices d
      LEFT JOIN employees e ON d.assigned_employee_id = e.id
      WHERE d.is_active = true
    `;

    const params = [];
    let paramCount = 1;

    // Filter by status
    if (filters.status) {
      queryText += ` AND d.status = $${paramCount}`;
      params.push(filters.status);
      paramCount++;
    }

    // Filter by device_type
    if (filters.device_type) {
      queryText += ` AND d.device_type = $${paramCount}`;
      params.push(filters.device_type);
      paramCount++;
    }

    // Filter by location
    if (filters.location) {
      queryText += ` AND d.location ILIKE $${paramCount}`;
      params.push(`%${filters.location}%`);
      paramCount++;
    }

    // Search by name or IP
    if (filters.search) {
      queryText += ` AND (d.name ILIKE $${paramCount} OR d.ip_address ILIKE $${paramCount})`;
      params.push(`%${filters.search}%`);
      paramCount++;
    }

    queryText += ' ORDER BY d.created_at DESC';

    const result = await query(queryText, params);
    return result.rows;
  } catch (error) {
    console.error('Get all devices service error:', error);
    throw error;
  }
};

/**
 * Get device by ID with employee info
 * @param {string} id - Device UUID
 * @returns {Promise<Object|null>} Device details or null if not found
 */
export const getDeviceById = async (id) => {
  try {
    console.log('===== getDeviceById START =====');
    console.log('Requested device ID:', id);

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!id || !uuidRegex.test(id)) {
      console.log('REJECTED: Invalid UUID format');
      throw new Error('Invalid device ID format');
    }

    // Simple query - NO is_active FILTER to avoid hiding devices
    const queryText = `
      SELECT
        id,
        name,
        ip_address,
        device_type,
        location,
        status,
        snmp_community,
        snmp_version,
        description,
        last_poll_time,
        is_active,
        created_at,
        updated_at,
        assigned_employee_id
      FROM devices
      WHERE id = $1
    `;

    const result = await query(queryText, [id]);
    console.log('Query executed, rows found:', result.rows.length);

    if (result.rows.length === 0) {
      console.log('Device NOT FOUND in database');
      return null;
    }

    const device = result.rows[0];
    console.log('Device found:', {
      id: device.id,
      name: device.name,
      is_active: device.is_active
    });

    // Fetch employee name separately (optional - won't fail if employee not found)
    if (device.assigned_employee_id) {
      try {
        const empResult = await query(
          'SELECT full_name, email, position, phone FROM employees WHERE id = $1',
          [device.assigned_employee_id]
        );
        if (empResult.rows.length > 0) {
          device.assigned_employee_name = empResult.rows[0].full_name;
          device.employee_email = empResult.rows[0].email;
          device.employee_position = empResult.rows[0].position;
          device.employee_phone = empResult.rows[0].phone;
          console.log('Employee info loaded:', device.assigned_employee_name);
        } else {
          device.assigned_employee_name = 'Unknown';
          console.log('Employee not found for ID:', device.assigned_employee_id);
        }
      } catch (err) {
        console.warn('Could not fetch employee info:', err.message);
        device.assigned_employee_name = 'Unknown';
      }
    } else {
      device.assigned_employee_name = 'Unassigned';
    }

    console.log('===== getDeviceById SUCCESS =====');
    return device;
  } catch (error) {
    console.error('===== getDeviceById ERROR =====');
    console.error('Error details:', error);
    throw error;
  }
};

/**
 * Create new device
 * @param {Object} data - Device data
 * @returns {Promise<Object>} Created device
 */
export const createDevice = async (data) => {
  try {
    const { name, ip_address, device_type, location, assigned_employee_id } = data;

    // Validate required fields
    if (!name || !ip_address || !device_type || !location) {
      throw new Error('Name, IP address, device type, and location are required');
    }

    // Validate IP format
    if (!isValidIP(ip_address)) {
      throw new Error('Invalid IP address format');
    }

    // Check if IP already exists
    const existingDevice = await query(
      'SELECT id FROM devices WHERE ip_address = $1 AND is_active = true',
      [ip_address]
    );

    if (existingDevice.rows.length > 0) {
      throw new Error('Device with this IP address already exists');
    }

    const queryText = `
      INSERT INTO devices (name, ip_address, device_type, location, assigned_employee_id, status, is_active)
      VALUES ($1, $2, $3, $4, $5, 'offline', true)
      RETURNING *
    `;

    const result = await query(queryText, [
      name,
      ip_address,
      device_type,
      location,
      assigned_employee_id || null
    ]);

    return result.rows[0];
  } catch (error) {
    console.error('Create device service error:', error);
    throw error;
  }
};

/**
 * Update device by ID
 * @param {string} id - Device UUID
 * @param {Object} data - Updated device data
 * @returns {Promise<Object>} Updated device
 */
export const updateDevice = async (id, data) => {
  try {
    console.log('===== updateDevice START =====');
    console.log('Device ID:', id);
    console.log('Update data:', data);

    const { name, ip_address, device_type, location, assigned_employee_id, status } = data;

    // Check if device exists (NO is_active filter)
    const existingDevice = await query(
      'SELECT id, name FROM devices WHERE id = $1',
      [id]
    );

    if (existingDevice.rows.length === 0) {
      console.log('Device NOT FOUND');
      throw new Error('Device not found');
    }

    console.log('Device found:', existingDevice.rows[0].name);

    // Validate IP format if provided
    if (ip_address && !isValidIP(ip_address)) {
      throw new Error('Invalid IP address format');
    }

    // Check if new IP already exists (exclude current device, NO is_active filter)
    if (ip_address) {
      const duplicateIP = await query(
        'SELECT id FROM devices WHERE ip_address = $1 AND id != $2',
        [ip_address, id]
      );

      if (duplicateIP.rows.length > 0) {
        throw new Error('Another device with this IP address already exists');
      }
    }

    // Build dynamic update query
    const updates = [];
    const params = [];
    let paramCount = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramCount}`);
      params.push(name);
      paramCount++;
    }

    if (ip_address !== undefined) {
      updates.push(`ip_address = $${paramCount}`);
      params.push(ip_address);
      paramCount++;
    }

    if (device_type !== undefined) {
      updates.push(`device_type = $${paramCount}`);
      params.push(device_type);
      paramCount++;
    }

    if (location !== undefined) {
      updates.push(`location = $${paramCount}`);
      params.push(location);
      paramCount++;
    }

    if (assigned_employee_id !== undefined) {
      updates.push(`assigned_employee_id = $${paramCount}`);
      params.push(assigned_employee_id);
      paramCount++;
    }

    if (status !== undefined) {
      updates.push(`status = $${paramCount}`);
      params.push(status);
      paramCount++;
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    if (updates.length === 1) {
      throw new Error('No fields to update');
    }

    params.push(id);
    const queryText = `
      UPDATE devices
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING *
    `;

    console.log('Executing update query...');
    const result = await query(queryText, params);

    console.log('✅ Device updated successfully');
    console.log('===== updateDevice SUCCESS =====');

    return result.rows[0];
  } catch (error) {
    console.error('===== updateDevice ERROR =====');
    console.error('Error:', error);
    throw error;
  }
};

/**
 * Soft delete device by ID
 * @param {string} id - Device UUID
 * @returns {Promise<Object>} Success message
 */
export const deleteDevice = async (id) => {
  try {
    console.log('===== deleteDevice START =====');
    console.log('Device ID:', id);

    // Check device exists first (NO is_active filter)
    const checkResult = await query(
      'SELECT id, name FROM devices WHERE id = $1',
      [id]
    );

    if (checkResult.rows.length === 0) {
      console.log('Device NOT FOUND');
      throw new Error('Device not found');
    }

    console.log('Device found:', checkResult.rows[0].name);
    console.log('Setting is_active = false...');

    // Soft delete (NO is_active filter in WHERE)
    const result = await query(
      'UPDATE devices SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING id',
      [id]
    );

    console.log('✅ Device deleted successfully');
    console.log('===== deleteDevice SUCCESS =====');

    return { message: 'Device deleted successfully' };
  } catch (error) {
    console.error('===== deleteDevice ERROR =====');
    console.error('Error:', error);
    throw error;
  }
};

/**
 * Get device statistics
 * @returns {Promise<Object>} Device stats
 */
export const getDeviceStats = async () => {
  try {
    const queryText = `
      SELECT
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'online' THEN 1 END) as up,
        COUNT(CASE WHEN status = 'offline' THEN 1 END) as down,
        COUNT(CASE WHEN status = 'warning' THEN 1 END) as warning
      FROM devices
      WHERE is_active = true
    `;

    const result = await query(queryText);

    // Convert string counts to integers
    const stats = result.rows[0];
    return {
      total: parseInt(stats.total, 10),
      up: parseInt(stats.up, 10),
      down: parseInt(stats.down, 10),
      warning: parseInt(stats.warning, 10)
    };
  } catch (error) {
    console.error('Get device stats service error:', error);
    throw error;
  }
};

export default {
  getAllDevices,
  getDeviceById,
  createDevice,
  updateDevice,
  deleteDevice,
  getDeviceStats
};
