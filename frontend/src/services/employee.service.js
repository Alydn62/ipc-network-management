import axios from 'axios';
import { API_URL } from '../config/api.config';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Employee CRUD
export const getAllEmployees = async (filters = {}) => {
  try {
    const response = await axios.get(`${API_URL}/employees`, {
      headers: getAuthHeader(),
      params: filters
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch employees' };
  }
};

export const getEmployeeById = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/employees/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch employee details' };
  }
};

export const createEmployee = async (employeeData) => {
  try {
    const response = await axios.post(`${API_URL}/employees`, employeeData, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to create employee' };
  }
};

export const updateEmployee = async (id, employeeData) => {
  try {
    const response = await axios.put(`${API_URL}/employees/${id}`, employeeData, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to update employee' };
  }
};

export const deleteEmployee = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/employees/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to delete employee' };
  }
};

export const getEmployeeStats = async () => {
  try {
    const response = await axios.get(`${API_URL}/employees/stats`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch employee stats' };
  }
};

// Department Management
export const getAllDepartments = async () => {
  try {
    const response = await axios.get(`${API_URL}/employees/departments`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch departments' };
  }
};

export const createDepartment = async (departmentData) => {
  try {
    const response = await axios.post(`${API_URL}/employees/departments`, departmentData, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to create department' };
  }
};

export const updateDepartment = async (id, departmentData) => {
  try {
    const response = await axios.put(`${API_URL}/employees/departments/${id}`, departmentData, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to update department' };
  }
};

export const deleteDepartment = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/employees/departments/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to delete department' };
  }
};

// Asset Assignment
export const assignAsset = async (employeeId, assignmentData) => {
  try {
    const response = await axios.post(
      `${API_URL}/employees/${employeeId}/assign-asset`,
      assignmentData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to assign asset' };
  }
};

export const getEmployeeAssets = async (employeeId) => {
  try {
    const response = await axios.get(`${API_URL}/employees/${employeeId}/assets`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch employee assets' };
  }
};

export const returnAsset = async (assignmentId, returnData) => {
  try {
    const response = await axios.post(
      `${API_URL}/employees/assets/${assignmentId}/return`,
      returnData,
      {
        headers: getAuthHeader()
      }
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to return asset' };
  }
};

export const getCurrentAssignments = async (filters = {}) => {
  try {
    const response = await axios.get(`${API_URL}/employees/assignments/current`, {
      headers: getAuthHeader(),
      params: filters
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch current assignments' };
  }
};

export const getAssignmentStats = async () => {
  try {
    const response = await axios.get(`${API_URL}/employees/assignments/stats`, {
      headers: getAuthHeader()
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { success: false, message: 'Failed to fetch assignment stats' };
  }
};
