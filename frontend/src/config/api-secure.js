/**
 * SECURE API Configuration - Best Practice Example
 * 
 * This demonstrates the most secure way to handle API configuration
 * in a frontend application.
 */

// 1. Get base URL from environment (safe to expose)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// 2. Validate the API URL format (security check)
const isValidUrl = (url) => {
  try {
    const parsedUrl = new URL(url);
    // Only allow https in production
    if (import.meta.env.PROD && parsedUrl.protocol !== 'https:') {
      console.error('Production must use HTTPS');
      return false;
    }
    return true;
  } catch {
    return false;
  }
};

if (!isValidUrl(API_BASE_URL)) {
  throw new Error('Invalid API URL configuration');
}

// 3. Create axios instance with secure defaults
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
  // Security: Don't send credentials to different origins
  withCredentials: false,
});

// 4. Request interceptor - Add auth token securely
apiClient.interceptors.request.use(
  (config) => {
    // Get token from secure storage (httpOnly cookie is better, but localStorage works)
    const token = localStorage.getItem('token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Security: Log requests in development only
    if (import.meta.env.DEV) {
      console.log('API Request:', config.method.toUpperCase(), config.url);
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 5. Response interceptor - Handle errors globally
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/';
          break;
        case 403:
          console.error('Access forbidden');
          break;
        case 500:
          console.error('Server error');
          break;
      }
    } else if (error.request) {
      console.error('Network error - no response received');
    }
    
    return Promise.reject(error);
  }
);

// 6. API endpoints organized by feature
export const API = {
  auth: {
    loginStaff: () => apiClient.post('/api/auth/login/staff'),
    loginStudent: () => apiClient.post('/api/auth/login/student'),
    logout: () => apiClient.post('/api/auth/logout'),
    profile: () => apiClient.get('/api/auth/profile'),
  },
  
  landing: {
    getInfo: () => apiClient.get('/api/landing/info'),
    getGallery: () => apiClient.get('/api/landing/gallery'),
    getStaff: () => apiClient.get('/api/landing/staff'),
    getStatistics: () => apiClient.get('/api/landing/statistics'),
    submitContact: (data) => apiClient.post('/api/landing/contact', data),
  },
  
  exam: {
    uploadScores: (data) => apiClient.post('/api/exam/scores', data),
    getScores: (classId, subjectId, termId, sessionId) => 
      apiClient.get(`/api/exam/scores/${classId}/${subjectId}/${termId}/${sessionId}`),
    getStudentAverage: (studentId, termId, sessionId) => 
      apiClient.get(`/api/exam/scores/average/${studentId}/${termId}/${sessionId}`),
  },
  
  // Add more endpoints as needed...
};

// 7. Export base URL for special cases
export { API_BASE_URL };

// 8. Export helper for file uploads
export const uploadFile = async (endpoint, file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  
  return apiClient.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      }
    },
  });
};

export default apiClient;
