import * as alertsService from './alerts.service.js';

export const getActiveAlerts = async (req, res) => {
  try {
    const alerts = await alertsService.getActiveAlerts();
    res.json({ success: true, data: alerts, count: alerts.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAlertHistory = async (req, res) => {
  try {
    const alerts = await alertsService.getAlertHistory(req.query);
    res.json({ success: true, data: alerts, count: alerts.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const acknowledgeAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const alert = await alertsService.acknowledgeAlert(id, req.user.id);
    res.json({ success: true, message: 'Alert acknowledged', data: alert });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAlertRules = async (req, res) => {
  try {
    const rules = await alertsService.getAlertRules();
    res.json({ success: true, data: rules, count: rules.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAlertRule = async (req, res) => {
  try {
    const rule = await alertsService.createAlertRule(req.body);
    res.json({ success: true, message: 'Alert rule created', data: rule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAlertRule = async (req, res) => {
  try {
    const { id } = req.params;
    const rule = await alertsService.updateAlertRule(id, req.body);
    res.json({ success: true, message: 'Alert rule updated', data: rule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAlertRule = async (req, res) => {
  try {
    const { id } = req.params;
    await alertsService.deleteAlertRule(id);
    res.json({ success: true, message: 'Alert rule deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
