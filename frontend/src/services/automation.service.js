import axios from 'axios';
import { API_URL } from '../config/api.config';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// VLAN Automation
export const configureVlan = async (vlanData) => {
  try {
    const response = await axios.post(
      `${API_URL}/automation/vlan/configure`,
      vlanData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to configure VLAN' };
  }
};

export const verifyVlan = async (verificationData) => {
  try {
    const response = await axios.post(
      `${API_URL}/automation/vlan/verify`,
      verificationData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to verify VLAN' };
  }
};

export const getVlanTemplates = async () => {
  try {
    const response = await axios.get(`${API_URL}/automation/vlan/templates`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch VLAN templates' };
  }
};

// Routing Automation
export const configureRoute = async (routeData) => {
  try {
    const response = await axios.post(
      `${API_URL}/automation/routing/configure`,
      routeData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to configure route' };
  }
};

export const verifyRoute = async (verificationData) => {
  try {
    const response = await axios.post(
      `${API_URL}/automation/routing/verify`,
      verificationData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to verify route' };
  }
};

export const deleteRoute = async (routeData) => {
  try {
    const response = await axios.delete(`${API_URL}/automation/routing/delete`, {
      headers: getAuthHeader(),
      data: routeData
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to delete route' };
  }
};

// Backup Automation (placeholders for future implementation)
export const createBackup = async (backupData) => {
  try {
    const response = await axios.post(
      `${API_URL}/automation/backup/create`,
      backupData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to create backup' };
  }
};

export const restoreBackup = async (restoreData) => {
  try {
    const response = await axios.post(
      `${API_URL}/automation/backup/restore`,
      restoreData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to restore backup' };
  }
};

export const getAllBackups = async (deviceId) => {
  try {
    const response = await axios.get(`${API_URL}/automation/backup/list/${deviceId}`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch backups' };
  }
};

export const scheduleBackup = async (scheduleData) => {
  try {
    const response = await axios.post(
      `${API_URL}/automation/backup/schedule`,
      scheduleData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to schedule backup' };
  }
};

// User Access Automation (placeholders for future implementation)
export const createUserAccess = async (userData) => {
  try {
    const response = await axios.post(
      `${API_URL}/automation/user-access/create`,
      userData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to create user access' };
  }
};

export const bulkCreateUsers = async (usersFile) => {
  try {
    const formData = new FormData();
    formData.append('file', usersFile);

    const response = await axios.post(
      `${API_URL}/automation/user-access/bulk-create`,
      formData,
      {
        headers: {
          ...getAuthHeader(),
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to bulk create users' };
  }
};

export const deleteUserAccess = async (deleteData) => {
  try {
    const response = await axios.post(
      `${API_URL}/automation/user-access/delete`,
      deleteData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to delete user access' };
  }
};

// Automation Logs
export const getAutomationLogs = async (filters = {}) => {
  try {
    const response = await axios.get(`${API_URL}/automation/logs`, {
      headers: getAuthHeader(),
      params: filters
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch automation logs' };
  }
};
