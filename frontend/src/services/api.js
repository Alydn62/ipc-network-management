import axios from 'axios';
import { API_URL } from '../config/api.config';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  timeout: 30000, // Increased timeout for production
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Handle 401 Unauthorized - redirect to login
      if (error.response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }

      // Handle 403 Forbidden
      if (error.response.status === 403) {
        console.error('Access denied');
      }

      // Handle other errors
      const message = error.response.data?.message || 'An error occurred';
      return Promise.reject(new Error(message));
    }

    // Network error or no response
    return Promise.reject(new Error('Network error. Please check your connection.'));
  }
);

export default api;
