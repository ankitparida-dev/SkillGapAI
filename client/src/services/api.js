import axios from 'axios';

// Create an Axios instance pointing to your backend
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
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