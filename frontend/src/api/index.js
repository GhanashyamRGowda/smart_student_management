import axios from 'axios';

const BASE_URL = 'https://smart-student-management.onrender.com/api';

const axiosInstance = axios.create({ baseURL: BASE_URL });

axiosInstance.interceptors.request.use(config => {
  const token = localStorage.getItem('sms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosInstance.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

const req = async (fn) => {
  try { const res = await fn(); return res.data; }
  catch (e) { return { success: false, message: e.response?.data?.message || 'Network error. Is the server running?' }; }
};

export const authAPI = {
  login: (data) => req(() => axiosInstance.post('/auth/login', data)),
  register: (data) => req(() => axiosInstance.post('/auth/register', data)),
  me: () => req(() => axiosInstance.get('/auth/me')),
};

export const studentsAPI = {
  getAll: (params = '') => req(() => axiosInstance.get(`/students?${params}`)),
  getById: (id) => req(() => axiosInstance.get(`/students/${id}`)),
  getStats: () => req(() => axiosInstance.get('/students/stats')),
  create: (data) => req(() => axiosInstance.post('/students', data)),
  update: (id, data) => req(() => axiosInstance.put(`/students/${id}`, data)),
  delete: (id) => req(() => axiosInstance.delete(`/students/${id}`)),
};

export const coursesAPI = {
  getAll: (params = '') => req(() => axiosInstance.get(`/courses?${params}`)),
  getById: (id) => req(() => axiosInstance.get(`/courses/${id}`)),
  create: (data) => req(() => axiosInstance.post('/courses', data)),
  update: (id, data) => req(() => axiosInstance.put(`/courses/${id}`, data)),
  delete: (id) => req(() => axiosInstance.delete(`/courses/${id}`)),
};

export const attendanceAPI = {
  getAll: (params = '') => req(() => axiosInstance.get(`/attendance?${params}`)),
  getByStudent: (id) => req(() => axiosInstance.get(`/attendance/student/${id}`)),
  getTodayStats: () => req(() => axiosInstance.get('/attendance/today/stats')),
  markBulk: (data) => req(() => axiosInstance.post('/attendance/bulk', data)),
};

export const gradesAPI = {
  getAll: (params = '') => req(() => axiosInstance.get(`/grades?${params}`)),
  getReport: (id) => req(() => axiosInstance.get(`/grades/report/${id}`)),
  create: (data) => req(() => axiosInstance.post('/grades', data)),
  update: (id, data) => req(() => axiosInstance.put(`/grades/${id}`, data)),
  delete: (id) => req(() => axiosInstance.delete(`/grades/${id}`)),
};

export default axiosInstance;
