import snmp from 'net-snmp';
import { query } from '../../../shared/database/db.js';
import { CISCO_OIDS } from './oids.js';
import { checkAlertRules } from '../alerts/alerts.service.js';

/**
 * Poll a single device via SNMP
 * @param {string} deviceId - Device UUID
 * @returns {Promise<Object>} Polling results
 */
export const pollDevice = async (deviceId) => {
  try {
    // Get device information
    const deviceResult = await query(
      'SELECT * FROM devices WHERE id = $1 AND is_active = true',
      [deviceId]
    );

    if (deviceResult.rows.length === 0) {
      throw new Error('Device not found or inactive');
    }

    const device = deviceResult.rows[0];
    const community = device.snmp_community || 'public';
    const timeout = parseInt(process.env.SNMP_TIMEOUT) || 5000;
    const retries = parseInt(process.env.SNMP_RETRIES) || 3;

    // Poll device with retry mechanism
    const metrics = await pollWithRetry(
      device.ip_address,
      community,
      timeout,
      retries
    );

    if (metrics.success) {
      // Store metrics
      await storeMetrics(deviceId, metrics.data);

      // Update device status to online
      await updateDeviceStatus(deviceId, 'online');

      // Check alert rules against metrics
      try {
        await checkAlertRules(deviceId, {
          cpu_usage: metrics.data.cpu_usage,
          memory_usage: parseFloat(metrics.data.memory_usage_percent),
          bandwidth_in: metrics.data.bandwidth_in,
          bandwidth_out: metrics.data.bandwidth_out,
        });
      } catch (alertError) {
        console.error('Alert check error:', alertError);
        // Don't fail polling if alert check fails
      }

      return {
        success: true,
        deviceId,
        metrics: metrics.data,
        timestamp: new Date().toISOString(),
      };
    } else {
      // Update device status to offline
      await updateDeviceStatus(deviceId, 'offline');

      // Log error
      await logSnmpError(deviceId, metrics.error);

      return {
        success: false,
        deviceId,
        error: metrics.error,
      };
    }
  } catch (error) {
    console.error('Poll device error:', error);
    throw error;
  }
};

/**
 * Poll device with retry mechanism
 * @param {string} ipAddress - Device IP
 * @param {string} community - SNMP community string
 * @param {number} timeout - Timeout in ms
 * @param {number} maxRetries - Maximum retries
 * @returns {Promise<Object>} Poll results
 */
const pollWithRetry = async (ipAddress, community, timeout, maxRetries) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const metrics = await performSnmpGet(ipAddress, community, timeout);
      return { success: true, data: metrics };
    } catch (error) {
      console.error(`Poll attempt ${attempt} failed for ${ipAddress}:`, error.message);

      if (attempt === maxRetries) {
        return {
          success: false,
          error: `Failed after ${maxRetries} attempts: ${error.message}`
        };
      }

      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }
};

/**
 * Perform SNMP GET operation
 * @param {string} ipAddress - Device IP
 * @param {string} community - SNMP community
 * @param {number} timeout - Timeout in ms
 * @returns {Promise<Object>} Metrics data
 */
const performSnmpGet = (ipAddress, community, timeout) => {
  return new Promise((resolve, reject) => {
    const session = snmp.createSession(ipAddress, community, {
      timeout: timeout,
      retries: 0, // We handle retries ourselves
      version: snmp.Version2c,
    });

    const oids = [
      CISCO_OIDS.CPU_5_MIN,
      CISCO_OIDS.MEMORY_USED,
      CISCO_OIDS.MEMORY_FREE,
      CISCO_OIDS.IF_IN_OCTETS + '.1', // Interface 1 In
      CISCO_OIDS.IF_OUT_OCTETS + '.1', // Interface 1 Out
      CISCO_OIDS.SYS_UPTIME,
    ];

    session.get(oids, (error, varbinds) => {
      session.close();

      if (error) {
        reject(error);
      } else {
        try {
          const metrics = parseSnmpResponse(varbinds);
          resolve(metrics);
        } catch (parseError) {
          reject(parseError);
        }
      }
    });
  });
};

/**
 * Parse SNMP response into metrics
 * @param {Array} varbinds - SNMP varbinds
 * @returns {Object} Parsed metrics
 */
const parseSnmpResponse = (varbinds) => {
  const metrics = {
    cpu_usage: 0,
    memory_used: 0,
    memory_free: 0,
    memory_usage_percent: 0,
    bandwidth_in: 0,
    bandwidth_out: 0,
    uptime: 0,
  };

  if (varbinds[0] && !snmp.isVarbindError(varbinds[0])) {
    metrics.cpu_usage = parseFloat(varbinds[0].value) || 0;
  }

  if (varbinds[1] && !snmp.isVarbindError(varbinds[1])) {
    metrics.memory_used = parseInt(varbinds[1].value) || 0;
  }

  if (varbinds[2] && !snmp.isVarbindError(varbinds[2])) {
    metrics.memory_free = parseInt(varbinds[2].value) || 0;
  }

  // Calculate memory usage percentage
  const totalMemory = metrics.memory_used + metrics.memory_free;
  if (totalMemory > 0) {
    metrics.memory_usage_percent = ((metrics.memory_used / totalMemory) * 100).toFixed(2);
  }

  if (varbinds[3] && !snmp.isVarbindError(varbinds[3])) {
    metrics.bandwidth_in = parseInt(varbinds[3].value) || 0;
  }

  if (varbinds[4] && !snmp.isVarbindError(varbinds[4])) {
    metrics.bandwidth_out = parseInt(varbinds[4].value) || 0;
  }

  if (varbinds[5] && !snmp.isVarbindError(varbinds[5])) {
    metrics.uptime = parseInt(varbinds[5].value) || 0;
  }

  return metrics;
};

/**
 * Store metrics to database
 * @param {string} deviceId - Device UUID
 * @param {Object} metrics - Metrics data
 */
export const storeMetrics = async (deviceId, metrics) => {
  try {
    await query(
      `INSERT INTO device_metrics
       (device_id, cpu_usage, memory_usage, bandwidth_in, bandwidth_out, response_time)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        deviceId,
        metrics.cpu_usage,
        parseFloat(metrics.memory_usage_percent),
        metrics.bandwidth_in,
        metrics.bandwidth_out,
        0, // Response time can be calculated if needed
      ]
    );
  } catch (error) {
    console.error('Store metrics error:', error);
    throw error;
  }
};

/**
 * Update device status
 * @param {string} deviceId - Device UUID
 * @param {string} status - Status (online/offline/warning)
 */
export const updateDeviceStatus = async (deviceId, status) => {
  try {
    await query(
      'UPDATE devices SET status = $1, last_poll_time = CURRENT_TIMESTAMP WHERE id = $2',
      [status, deviceId]
    );
  } catch (error) {
    console.error('Update device status error:', error);
    throw error;
  }
};

/**
 * Log SNMP error
 * @param {string} deviceId - Device UUID
 * @param {string} errorMessage - Error message
 */
const logSnmpError = async (deviceId, errorMessage) => {
  try {
    await query(
      'INSERT INTO snmp_errors (device_id, error_type, error_message, error_count) VALUES ($1, $2, $3, $4)',
      [deviceId, 'timeout', errorMessage, 0]
    );
  } catch (error) {
    console.error('Log SNMP error failed:', error);
  }
};

/**
 * Poll all active devices
 * @returns {Promise<Object>} Polling summary
 */
export const pollAllDevices = async () => {
  try {
    const devicesResult = await query(
      'SELECT id, name, ip_address FROM devices WHERE is_active = true'
    );

    const devices = devicesResult.rows;
    const results = {
      total: devices.length,
      successful: 0,
      failed: 0,
      details: [],
    };

    for (const device of devices) {
      try {
        const pollResult = await pollDevice(device.id);
        if (pollResult.success) {
          results.successful++;
        } else {
          results.failed++;
        }
        results.details.push({
          deviceId: device.id,
          deviceName: device.name,
          success: pollResult.success,
          error: pollResult.error || null,
        });
      } catch (error) {
        results.failed++;
        results.details.push({
          deviceId: device.id,
          deviceName: device.name,
          success: false,
          error: error.message,
        });
      }
    }

    console.log(`Polling completed: ${results.successful}/${results.total} successful`);
    return results;
  } catch (error) {
    console.error('Poll all devices error:', error);
    throw error;
  }
};

/**
 * Get device metrics history
 * @param {string} deviceId - Device UUID
 * @param {number} hours - Hours of history (default 24)
 * @returns {Promise<Array>} Metrics history
 */
export const getDeviceMetrics = async (deviceId, hours = 24) => {
  try {
    const result = await query(
      `SELECT * FROM device_metrics
       WHERE device_id = $1
       AND timestamp >= NOW() - INTERVAL '${hours} hours'
       ORDER BY timestamp DESC`,
      [deviceId]
    );

    return result.rows;
  } catch (error) {
    console.error('Get device metrics error:', error);
    throw error;
  }
};

/**
 * Get latest metrics for device
 * @param {string} deviceId - Device UUID
 * @returns {Promise<Object>} Latest metrics
 */
export const getLatestMetrics = async (deviceId) => {
  try {
    const result = await query(
      `SELECT * FROM device_metrics
       WHERE device_id = $1
       ORDER BY timestamp DESC
       LIMIT 1`,
      [deviceId]
    );

    return result.rows[0] || null;
  } catch (error) {
    console.error('Get latest metrics error:', error);
    throw error;
  }
};

/**
 * Get recent SNMP errors
 * @param {number} limit - Number of errors to fetch
 * @returns {Promise<Array>} Recent errors
 */
export const getRecentErrors = async (limit = 50) => {
  try {
    const result = await query(
      `SELECT se.*, d.name as device_name, d.ip_address
       FROM snmp_errors se
       JOIN devices d ON se.device_id = d.id
       ORDER BY se.timestamp DESC
       LIMIT $1`,
      [limit]
    );

    return result.rows;
  } catch (error) {
    console.error('Get recent errors error:', error);
    throw error;
  }
};

export default {
  pollDevice,
  pollAllDevices,
  storeMetrics,
  updateDeviceStatus,
  getDeviceMetrics,
  getLatestMetrics,
  getRecentErrors,
};
