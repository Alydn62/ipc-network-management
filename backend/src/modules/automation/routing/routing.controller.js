import * as routingService from './routing.service.js';

export const configureRoute = async (req, res) => {
  try {
    const { device_id, destination, mask, next_hop, admin_distance } = req.body;

    if (!device_id || !destination || !mask || !next_hop) {
      return res.status(400).json({
        success: false,
        message: 'Device ID, destination, mask, and next hop are required',
      });
    }

    const result = await routingService.configureStaticRoute(
      device_id,
      destination,
      mask,
      next_hop,
      admin_distance || 1
    );

    res.json({
      success: result.success,
      message: result.success ? 'Route configured successfully' : 'Route configuration failed',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const verifyRoute = async (req, res) => {
  try {
    const { device_id, destination } = req.body;

    if (!device_id || !destination) {
      return res.status(400).json({
        success: false,
        message: 'Device ID and destination are required',
      });
    }

    const result = await routingService.verifyRoute(device_id, destination);

    res.json({
      success: true,
      message: result.route_exists ? 'Route exists' : 'Route not found',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteRoute = async (req, res) => {
  try {
    const { device_id, destination, mask, next_hop } = req.body;

    if (!device_id || !destination || !mask || !next_hop) {
      return res.status(400).json({
        success: false,
        message: 'Device ID, destination, mask, and next hop are required',
      });
    }

    const result = await routingService.deleteRoute(device_id, destination, mask, next_hop);

    res.json({
      success: result.success,
      message: result.success ? 'Route deleted successfully' : 'Route deletion failed',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
