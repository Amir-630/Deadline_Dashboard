/**
 * API Service
 * Handles all communication with the backend API
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

// Store auth instance reference
let authInstance = null;

export const setAuthInstance = (auth) => {
  authInstance = auth;
};

// Helper function to get auth token
const getAuthToken = async () => {
  if (authInstance && authInstance.currentUser) {
    try {
      return await authInstance.currentUser.getIdToken();
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }
  return null;
};

// Helper function to make authenticated requests
const apiRequest = async (endpoint, options = {}) => {
  const token = await getAuthToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// API methods
export const api = {
  // Tasks
  getTasks: () => apiRequest('/api/tasks'),
  
  createTask: (taskData) => apiRequest('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData),
  }),
  
  updateTask: (taskId, updates) => apiRequest(`/api/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  }),
  
  deleteTask: (taskId) => apiRequest(`/api/tasks/${taskId}`, {
    method: 'DELETE',
  }),
  
  // AI Plan Generation
  generatePlan: (taskId, apiKey) => apiRequest(`/api/tasks/${taskId}/generate-plan`, {
    method: 'POST',
    body: JSON.stringify({ apiKey }),
  }),
  
  generateSchedule: (taskId, subTasks) => apiRequest(`/api/tasks/${taskId}/generate-schedule`, {
    method: 'POST',
    body: JSON.stringify({ subTasks }),
  }),
  
  // Analytics
  getAnalytics: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.course) params.append('course', filters.course);
    if (filters.timePeriod) params.append('timePeriod', filters.timePeriod);
    return apiRequest(`/api/analytics?${params.toString()}`);
  },
};

