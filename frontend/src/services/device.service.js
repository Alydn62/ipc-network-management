import api from './api';

/**
 * Get all devices with optional filters
 * @param {Object} filters - Filter options
 * @returns {Promise<Array>} List of devices
 */
export const getAllDevices = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.device_type) params.append('device_type', filters.device_type);
    if (filters.location) params.append('location', filters.location);
    if (filters.search) params.append('search', filters.search);

    const queryString = params.toString();
    const url = queryString ? `/devices?${queryString}` : '/devices';

    const response = await api.get(url);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get device by ID
 * @param {number} id - Device ID
 * @returns {Promise<Object>} Device details
 */
export const getDeviceById = async (id) => {
  try {
    const response = await api.get(`/devices/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Get device statistics
 * @returns {Promise<Object>} Device stats
 */
export const getDeviceStats = async () => {
  try {
    const response = await api.get('/devices/stats');
    return response.data;
  } catch (error) {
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
    const response = await api.post('/devices', data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Update device
 * @param {number} id - Device ID
 * @param {Object} data - Updated data
 * @returns {Promise<Object>} Updated device
 */
export const updateDevice = async (id, data) => {
  try {
    const response = await api.put(`/devices/${id}`, data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Delete device
 * @param {number} id - Device ID
 * @returns {Promise<Object>} Response
 */
export const deleteDevice = async (id) => {
  try {
    const response = await api.delete(`/devices/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default {
  getAllDevices,
  getDeviceById,
  getDeviceStats,
  createDevice,
  updateDevice,
  deleteDevice,
};
