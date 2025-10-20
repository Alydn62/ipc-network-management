import * as devicesService from './devices.service.js';

/**
 * Get all devices with optional filters
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const getAll = async (req, res, next) => {
  try {
    const filters = {
      status: req.query.status,
      device_type: req.query.device_type,
      location: req.query.location,
      search: req.query.search
    };

    const devices = await devicesService.getAllDevices(filters);

    res.status(200).json({
      success: true,
      data: devices,
      count: devices.length
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get device by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const getById = async (req, res, next) => {
  console.log('========================================');
  console.log('=== DEVICE GET BY ID START ===');
  console.log('========================================');
  console.log('Request params:', req.params);
  console.log('Device ID:', req.params.id);

  try {
    const { id } = req.params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!id || !uuidRegex.test(id)) {
      console.log('❌ REJECTED: Invalid UUID format');
      return res.status(400).json({
        success: false,
        message: 'Invalid device ID format'
      });
    }

    console.log('✅ UUID validation passed');
    const device = await devicesService.getDeviceById(id);

    if (!device) {
      console.log('❌ Device not found in database');
      return res.status(404).json({
        success: false,
        message: 'Device not found'
      });
    }

    console.log('✅ Device found:', device.name);
    console.log('========================================');
    console.log('=== DEVICE GET BY ID SUCCESS ===');
    console.log('========================================');

    res.status(200).json({
      success: true,
      data: device
    });
  } catch (error) {
    console.error('========================================');
    console.error('=== DEVICE GET BY ID ERROR ===');
    console.error('========================================');
    console.error('Error:', error);
    next(error);
  }
};

/**
 * Create new device
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const create = async (req, res, next) => {
  try {
    const { name, ip_address, device_type, location, managed_by } = req.body;

    // Validate required fields
    if (!name || !ip_address || !device_type || !location) {
      return res.status(400).json({
        success: false,
        message: 'Name, IP address, device type, and location are required'
      });
    }

    const device = await devicesService.createDevice(req.body);

    res.status(201).json({
      success: true,
      message: 'Device created successfully',
      data: device
    });
  } catch (error) {
    if (error.message.includes('required') ||
        error.message.includes('Invalid') ||
        error.message.includes('already exists')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * Update device by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const update = async (req, res, next) => {
  console.log('========================================');
  console.log('=== DEVICE UPDATE START ===');
  console.log('========================================');
  console.log('Device ID:', req.params.id);
  console.log('Update data:', req.body);

  try {
    const { id } = req.params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!id || !uuidRegex.test(id)) {
      console.log('❌ REJECTED: Invalid UUID format');
      return res.status(400).json({
        success: false,
        message: 'Invalid device ID format'
      });
    }

    // Check if there's any data to update
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No data provided for update'
      });
    }

    console.log('✅ UUID validation passed, updating device...');
    const device = await devicesService.updateDevice(id, req.body);

    console.log('✅ Device updated successfully');
    console.log('========================================');
    console.log('=== DEVICE UPDATE SUCCESS ===');
    console.log('========================================');

    res.status(200).json({
      success: true,
      message: 'Device updated successfully',
      data: device
    });
  } catch (error) {
    console.error('========================================');
    console.error('=== DEVICE UPDATE ERROR ===');
    console.error('========================================');
    console.error('Error:', error);

    if (error.message === 'Device not found') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    if (error.message.includes('Invalid') ||
        error.message.includes('already exists') ||
        error.message.includes('No fields')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * Delete device by ID (soft delete)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const remove = async (req, res, next) => {
  console.log('========================================');
  console.log('=== DEVICE DELETE START ===');
  console.log('========================================');
  console.log('Device ID:', req.params.id);

  try {
    const { id } = req.params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!id || !uuidRegex.test(id)) {
      console.log('❌ REJECTED: Invalid UUID format');
      return res.status(400).json({
        success: false,
        message: 'Invalid device ID format'
      });
    }

    console.log('✅ UUID validation passed, deleting device...');
    const result = await devicesService.deleteDevice(id);

    console.log('✅ Device deleted successfully');
    console.log('========================================');
    console.log('=== DEVICE DELETE SUCCESS ===');
    console.log('========================================');

    res.status(200).json({
      success: true,
      message: result.message
    });
  } catch (error) {
    console.error('========================================');
    console.error('=== DEVICE DELETE ERROR ===');
    console.error('========================================');
    console.error('Error:', error);

    if (error.message === 'Device not found') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

/**
 * Get device statistics
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const getStats = async (req, res, next) => {
  try {
    const stats = await devicesService.getDeviceStats();

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAll,
  getById,
  create,
  update,
  remove,
  getStats
};
