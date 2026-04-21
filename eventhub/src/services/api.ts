import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authAPI = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (data: any) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/profile', data),
};

// Events API
export const eventsAPI = {
  getEvents: (params?: any) => api.get('/events', { params }),
  getEvent: (id: string) => api.get(`/events/${id}`),
  createEvent: (data: any) => api.post('/events', data),
  updateEvent: (id: string, data: any) => api.put(`/events/${id}`, data),
  deleteEvent: (id: string) => api.delete(`/events/${id}`),
  joinEvent: (id: string) => api.post(`/events/${id}/join`),
  leaveEvent: (id: string) => api.post(`/events/${id}/leave`),
  getCalendarEvents: (params: any) => api.get('/calendar/events', { params }),
};

// Projects API
export const projectsAPI = {
  getProjects: () => api.get('/projects'),
  getProject: (id: string) => api.get(`/projects/${id}`),
  createProject: (data: any) => api.post('/projects', data),
  updateProject: (id: string, data: any) => api.put(`/projects/${id}`, data),
  deleteProject: (id: string) => api.delete(`/projects/${id}`),
  getMembers: (id: string) => api.get(`/projects/${id}/members`),
  addMember: (id: string, data: any) => api.post(`/projects/${id}/members`, data),
  removeMember: (projectId: string, userId: string) => 
    api.delete(`/projects/${projectId}/members/${userId}`),
};

// Todos API
export const todosAPI = {
  getTodos: () => api.get('/todos'),
  createTodo: (data: any) => api.post('/todos', data),
  updateTodo: (id: string, data: any) => api.put(`/todos/${id}`, data),
  deleteTodo: (id: string) => api.delete(`/todos/${id}`),
  getProjectTodos: (projectId: string) => api.get(`/projects/${projectId}/todos`),
};

// Meetings API
export const meetingsAPI = {
  getMeetings: () => api.get('/meetings'),
  getMeeting: (id: string) => api.get(`/meetings/${id}`),
  createMeeting: (data: any) => api.post('/meetings', data),
  updateMeeting: (id: string, data: any) => api.put(`/meetings/${id}`, data),
  deleteMeeting: (id: string) => api.delete(`/meetings/${id}`),
  getMessages: (id: string) => api.get(`/meetings/${id}/messages`),
};

// Files API
export const filesAPI = {
  uploadFile: (file: File, projectId?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (projectId) formData.append('project_id', projectId);
    return api.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getFileUrl: (filename: string) => `/api/files/${filename}`,
};

// Notifications API
export const notificationsAPI = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// Analytics API
export const analyticsAPI = {
  getOverview: () => api.get('/analytics/overview'),
  getEventAnalytics: () => api.get('/analytics/events'),
  getProjectAnalytics: () => api.get('/analytics/projects'),
};

// Users API
export const usersAPI = {
  searchUsers: (query: string) => api.get('/users/search', { params: { q: query } }),
  getUser: (id: string) => api.get(`/users/${id}`),
};