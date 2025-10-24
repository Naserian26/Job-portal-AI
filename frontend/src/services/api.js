// frontend/src/services/api.js (updated)
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken
          });
          
          const { access_token } = response.data;
          localStorage.setItem('access_token', access_token);
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/me', profileData),
  uploadResume: (formData) => api.post('/auth/upload-resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  logout: () => api.post('/auth/logout')
};

// Jobs API
export const jobsAPI = {
  getJobs: (params) => api.get('/jobs', { params }),
  getJob: (jobId) => api.get(`/jobs/${jobId}`),
  createJob: (jobData) => api.post('/jobs', jobData),
  updateJob: (jobId, jobData) => api.put(`/jobs/${jobId}`, jobData),
  deleteJob: (jobId) => api.delete(`/jobs/${jobId}`),
  applyJob: (jobId, applicationData) => api.post(`/jobs/${jobId}/apply`, applicationData),
  getJobApplications: (jobId) => api.get(`/applications?job_id=${jobId}`),
  updateApplicationStatus: (applicationId, statusData) => 
    api.put(`/applications/${applicationId}/status`, statusData)
};

// Matches API
export const matchesAPI = {
  getMatches: (page = 1) => api.get(`/matches?page=${page}`),
  getMatchDetail: (jobId) => api.get(`/matches/${jobId}`),
  computeMatches: () => api.post('/matches/compute')
};

// Messages API
export const messagesAPI = {
  getChats: () => api.get('/messages/chats'),
  getChatMessages: (chatId, page = 1) => 
    api.get(`/messages/chats/${chatId}/messages?page=${page}`),
  markChatRead: (chatId) => api.post(`/messages/chats/${chatId}/read`)
};

// Notifications API
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (notificationId) => api.put(`/notifications/${notificationId}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  getCount: () => api.get('/notifications/count')
};

// Applications API
export const applicationsAPI = {
  getApplications: (params) => api.get('/applications', { params }),
  getApplication: (applicationId) => api.get(`/applications/${applicationId}`),
  updateApplicationStatus: (applicationId, statusData) => 
    api.put(`/applications/${applicationId}/status`, statusData),
  updateApplicationNotes: (applicationId, notesData) => 
    api.put(`/applications/${applicationId}/notes`, notesData)
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  approveUser: (userId) => api.post(`/admin/users/${userId}/approve`),
  suspendUser: (userId) => api.post(`/admin/users/${userId}/suspend`),
  getReports: () => api.get('/admin/reports')
};

export default api;