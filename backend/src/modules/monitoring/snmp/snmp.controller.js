import * as snmpService from './snmp.service.js';

/**
 * Manual poll single device
 */
export const pollDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;

    const result = await snmpService.pollDevice(deviceId);

    res.json({
      success: true,
      message: result.success ? 'Device polled successfully' : 'Polling failed',
      data: result,
    });
  } catch (error) {
    console.error('Poll device controller error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Poll all devices
 */
export const pollAll = async (req, res) => {
  try {
    const results = await snmpService.pollAllDevices();

    res.json({
      success: true,
      message: `Polled ${results.total} devices`,
      data: results,
    });
  } catch (error) {
    console.error('Poll all devices controller error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get device metrics history
 */
export const getMetrics = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const hours = parseInt(req.query.hours) || 24;

    const metrics = await snmpService.getDeviceMetrics(deviceId, hours);

    res.json({
      success: true,
      data: metrics,
      count: metrics.length,
    });
  } catch (error) {
    console.error('Get metrics controller error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get latest metrics
 */
export const getLatestMetrics = async (req, res) => {
  try {
    const { deviceId } = req.params;

    const metrics = await snmpService.getLatestMetrics(deviceId);

    if (!metrics) {
      return res.status(404).json({
        success: false,
        message: 'No metrics found for device',
      });
    }

    res.json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    console.error('Get latest metrics controller error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get recent SNMP errors
 */
export const getErrors = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;

    const errors = await snmpService.getRecentErrors(limit);

    res.json({
      success: true,
      data: errors,
      count: errors.length,
    });
  } catch (error) {
    console.error('Get errors controller error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export default {
  pollDevice,
  pollAll,
  getMetrics,
  getLatestMetrics,
  getErrors,
};
