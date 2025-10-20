/**
 * API Configuration
 * Uses environment variable VITE_API_URL or fallback to localhost
 */

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default {
  API_URL
};
