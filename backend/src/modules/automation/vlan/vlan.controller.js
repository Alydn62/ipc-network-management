import * as vlanService from './vlan.service.js';

export const configureVLAN = async (req, res) => {
  try {
    const { device_id, vlan_id, vlan_name, ports } = req.body;

    // Validation
    if (!device_id || !vlan_id || !vlan_name) {
      return res.status(400).json({
        success: false,
        message: 'Device ID, VLAN ID, and VLAN name are required',
      });
    }

    const result = await vlanService.configureVLAN(device_id, vlan_id, vlan_name, ports);

    res.json({
      success: result.success,
      message: result.success ? 'VLAN configured successfully' : 'VLAN configuration failed',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const verifyVLAN = async (req, res) => {
  try {
    const { device_id, vlan_id } = req.body;

    // Validation
    if (!device_id || !vlan_id) {
      return res.status(400).json({
        success: false,
        message: 'Device ID and VLAN ID are required',
      });
    }

    const result = await vlanService.verifyVLAN(device_id, vlan_id);

    res.json({
      success: true,
      message: result.exists ? 'VLAN exists' : 'VLAN not found',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getTemplates = async (req, res) => {
  try {
    const templates = vlanService.getTemplates();
    res.json({
      success: true,
      data: templates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
