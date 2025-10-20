import api from './api';

// Poll device via SNMP
export const pollDevice = async (deviceId) => {
  return api.post(`/snmp/poll/${deviceId}`);
};

// Get SNMP errors
export const getSnmpErrors = async () => {
  return api.get('/snmp/errors');
};

// Get device metrics history (THIS WAS CALLING WRONG ENDPOINT)
export const getDeviceMetrics = async (deviceId, hours = 24) => {
  return api.get(`/snmp/metrics/${deviceId}`, { params: { hours } });
};

// Get metrics (alias for backward compatibility)
export const getMetrics = async (deviceId) => {
  return api.get(`/snmp/metrics/${deviceId}`);
};

// Get latest metrics for device (THIS WAS CALLING WRONG ENDPOINT)
export const getLatestMetrics = async (deviceId) => {
  return api.get(`/snmp/metrics/${deviceId}/latest`);
};

// Export as default object for easier imports
export default {
  pollDevice,
  getSnmpErrors,
  getDeviceMetrics,
  getMetrics,
  getLatestMetrics
};