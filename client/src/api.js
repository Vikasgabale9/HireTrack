import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000', timeout: 15000 });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('hiretrack_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && localStorage.getItem('hiretrack_token')) {
    localStorage.removeItem('hiretrack_token');
    localStorage.removeItem('hiretrack_user');
    window.dispatchEvent(new Event('hiretrack:unauthorized'));
  }
  return Promise.reject(error);
});
export const errorMessage = error => error.response?.data?.message || error.message || 'Something went wrong.';
export default api;
