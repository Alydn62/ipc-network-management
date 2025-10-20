import axios from 'axios';
import { API_URL } from '../config/api.config';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Alert Management
export const getActiveAlerts = async (filters = {}) => {
  try {
    const response = await axios.get(`${API_URL}/alerts/active`, {
      headers: getAuthHeader(),
      params: filters
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch active alerts' };
  }
};

export const getAlertHistory = async (filters = {}) => {
  try {
    const response = await axios.get(`${API_URL}/alerts/history`, {
      headers: getAuthHeader(),
      params: filters
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch alert history' };
  }
};

export const acknowledgeAlert = async (alertId, acknowledgementData = {}) => {
  try {
    const response = await axios.post(
      `${API_URL}/alerts/${alertId}/acknowledge`,
      acknowledgementData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to acknowledge alert' };
  }
};

// Alert Rules Management
export const getAllRules = async () => {
  try {
    const response = await axios.get(`${API_URL}/alerts/rules`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch alert rules' };
  }
};

export const createRule = async (ruleData) => {
  try {
    const response = await axios.post(`${API_URL}/alerts/rules`, ruleData, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to create alert rule' };
  }
};

export const updateRule = async (ruleId, ruleData) => {
  try {
    const response = await axios.put(`${API_URL}/alerts/rules/${ruleId}`, ruleData, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to update alert rule' };
  }
};

export const deleteRule = async (ruleId) => {
  try {
    const response = await axios.delete(`${API_URL}/alerts/rules/${ruleId}`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to delete alert rule' };
  }
};

// Alert Statistics
export const getAlertStats = async () => {
  try {
    const activeAlertsResponse = await axios.get(`${API_URL}/alerts/active`, {
      headers: getAuthHeader()
    });

    const activeAlerts = activeAlertsResponse.data.data || [];

    const stats = {
      total: activeAlerts.length,
      critical: activeAlerts.filter(alert => alert.severity === 'critical').length,
      warning: activeAlerts.filter(alert => alert.severity === 'warning').length,
      info: activeAlerts.filter(alert => alert.severity === 'info').length,
      acknowledged: activeAlerts.filter(alert => alert.acknowledged).length,
      unacknowledged: activeAlerts.filter(alert => !alert.acknowledged).length
    };

    return {
      success: true,
      data: stats
    };
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch alert statistics' };
  }
};
