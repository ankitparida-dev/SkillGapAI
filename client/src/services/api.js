import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://skillgapai-6pqv.onrender.com';

// const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Normalize so baseURL always ends with /api without doubling it
const normalizedBase = API_BASE_URL.replace(/\/+$/, '');
const baseURL = normalizedBase.endsWith('/api')
  ? normalizedBase
  : `${normalizedBase}/api`;

// Create an Axios instance pointing to your backend
const api = axios.create({
  baseURL,
});

// This interceptor automatically adds the token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;