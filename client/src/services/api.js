import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const isLocalApiUrl = (value) => {
  try {
    return ['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]'].includes(new URL(value).hostname);
  } catch {
    return false;
  }
};

const API_BASE_URL = import.meta.env.PROD
  ? configuredApiUrl && !isLocalApiUrl(configuredApiUrl)
    ? configuredApiUrl
    : 'https://skillgapai-6pqv.onrender.com'
  : configuredApiUrl || 'http://localhost:5000';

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