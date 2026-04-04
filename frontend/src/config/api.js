/**
 * Centralized API Configuration
 * 
 * This file provides a single source of truth for API endpoints.
 * The base URL is determined by the environment variable VITE_API_URL.
 * 
 * Usage:
 * import { API_BASE_URL, API_ENDPOINTS } from '@/config/api';
 * 
 * // Simple usage
 * axios.get(`${API_BASE_URL}/api/landing/info`);
 * 
 * // Or use predefined endpoints
 * axios.get(API_ENDPOINTS.landing.info);
 */

// Get API base URL from environment variable or use default
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Predefined API endpoints for easy access
export const API_ENDPOINTS = {
  // Authentication endpoints
  auth: {
    loginStaff: `${API_BASE_URL}/api/auth/login/staff`,
    loginStudent: `${API_BASE_URL}/api/auth/login/student`,
    logout: `${API_BASE_URL}/api/auth/logout`,
    profile: `${API_BASE_URL}/api/auth/profile`,
    changePassword: `${API_BASE_URL}/api/auth/change-password`,
    forgotPassword: `${API_BASE_URL}/api/auth/forgot-password`,
    resetPassword: (token) => `${API_BASE_URL}/api/auth/reset-password/${token}`,
  },

  // Landing page endpoints
  landing: {
    info: `${API_BASE_URL}/api/landing/info`,
    gallery: `${API_BASE_URL}/api/landing/gallery`,
    backgrounds: `${API_BASE_URL}/api/landing/backgrounds`,
    staff: `${API_BASE_URL}/api/landing/staff`,
    statistics: `${API_BASE_URL}/api/landing/statistics`,
    contact: `${API_BASE_URL}/api/landing/contact`,
    admissionRequest: `${API_BASE_URL}/api/landing/admission-request`,
    jobApplication: `${API_BASE_URL}/api/landing/job-application`,
    portalStatus: `${API_BASE_URL}/api/landing/portal-status`,
  },

  // Admin endpoints
  admin: {
    // Landing page management
    gallery: `${API_BASE_URL}/api/admin/landing/gallery`,
    history: `${API_BASE_URL}/api/admin/landing/history`,
    statistics: `${API_BASE_URL}/api/admin/landing/statistics`,
    staffProfile: `${API_BASE_URL}/api/admin/landing/staff-profile`,
    portalSettings: `${API_BASE_URL}/api/admin/landing/portal-settings`,
    
    // Staff management
    staff: `${API_BASE_URL}/api/admin/staff`,
    
    // Student management
    students: `${API_BASE_URL}/api/admin/students`,
    
    // Subject management
    subjects: `${API_BASE_URL}/api/admin/subjects`,
    
    // Class management
    classes: `${API_BASE_URL}/api/admin/classes`,
    
    // Session management
    sessions: `${API_BASE_URL}/api/admin/sessions`,
    
    // Task management
    tasks: `${API_BASE_URL}/api/admin/tasks`,
    
    // Analytics
    analytics: `${API_BASE_URL}/api/admin/analytics`,
    
    // Result access control
    resultAccess: `${API_BASE_URL}/api/admin/result-access`,
  },

  // Admission Officer endpoints
  admission: {
    students: `${API_BASE_URL}/api/admission/students`,
    requests: `${API_BASE_URL}/api/admission/requests`,
    letter: (studentId) => `${API_BASE_URL}/api/admission/letter/${studentId}`,
    studentsByClass: (classId) => `${API_BASE_URL}/api/admission/students/class/${classId}`,
    graduatedStudents: `${API_BASE_URL}/api/admission/students/graduated`,
    searchStudents: (query) => `${API_BASE_URL}/api/admission/students/search?q=${query}`,
  },

  // Exam Officer endpoints
  exam: {
    // Score management
    scores: `${API_BASE_URL}/api/exam/scores`,
    getScores: (classId, subjectId, termId, sessionId) => 
      `${API_BASE_URL}/api/exam/scores/${classId}/${subjectId}/${termId}/${sessionId}`,
    studentAverage: (studentId, termId, sessionId) => 
      `${API_BASE_URL}/api/exam/scores/average/${studentId}/${termId}/${sessionId}`,
    classStandings: (classId, termId, sessionId) =>
      `${API_BASE_URL}/api/exam/class-standings/${classId}/${termId}/${sessionId}`,
    
    // Rating management
    ratings: `${API_BASE_URL}/api/exam/ratings`,
    getRatings: (classId, termId, sessionId) => 
      `${API_BASE_URL}/api/exam/ratings/${classId}/${termId}/${sessionId}`,
    
    // Comments management
    comments: `${API_BASE_URL}/api/exam/comments`,
    getComments: (classId, termId, sessionId) => 
      `${API_BASE_URL}/api/exam/comments/${classId}/${termId}/${sessionId}`,
    
    // Attendance management
    attendance: `${API_BASE_URL}/api/exam/attendance`,
    getAttendance: (classId, termId, sessionId) => 
      `${API_BASE_URL}/api/exam/attendance/${classId}/${termId}/${sessionId}`,
    
    // Student promotion
    promote: `${API_BASE_URL}/api/exam/promote`,
    
    // Term update
    updateTerm: (termId) => `${API_BASE_URL}/api/exam/terms/${termId}`,
    
    // Document generation
    caSheet: (classId, termId, sessionId) => 
      `${API_BASE_URL}/api/exam/ca-sheet/${classId}/${termId}/${sessionId}`,
    resultSheet: (studentId, termId, sessionId) => 
      `${API_BASE_URL}/api/exam/result/${studentId}/${termId}/${sessionId}`,
    termlyBroadsheet: (classId, termId, sessionId) => 
      `${API_BASE_URL}/api/exam/termly-broadsheet/${classId}/${termId}/${sessionId}`,
    yearlyBroadsheet: (classId, sessionId) => 
      `${API_BASE_URL}/api/exam/yearly-broadsheet/${classId}/${sessionId}`,
    
    // Timetable management
    timetable: `${API_BASE_URL}/api/exam/timetable`,
    timetables: `${API_BASE_URL}/api/exam/timetables`,
    
    // Scheme of work management
    schemeOfWork: `${API_BASE_URL}/api/exam/scheme-of-work`,
    schemes: `${API_BASE_URL}/api/exam/schemes-of-work`,
    
    // Exam timetable management
    examTimetable: `${API_BASE_URL}/api/exam/exam-timetable`,
    examTimetables: `${API_BASE_URL}/api/exam/exam-timetables`,
  },

  // Teacher endpoints
  teacher: {
    tasks: `${API_BASE_URL}/api/teacher/tasks`,
    scores: `${API_BASE_URL}/api/teacher/scores`,
    ratings: `${API_BASE_URL}/api/teacher/ratings`,
    comments: `${API_BASE_URL}/api/teacher/comments`,
    attendance: `${API_BASE_URL}/api/teacher/attendance`,
    timetables: `${API_BASE_URL}/api/teacher/timetables`,
    schemes: `${API_BASE_URL}/api/teacher/schemes`,
    examTimetables: `${API_BASE_URL}/api/teacher/exam-timetables`,
  },

  // Student endpoints
  student: {
    profile: `${API_BASE_URL}/api/student/profile`,
    termlyResults: (sessionId, termId) => 
      `${API_BASE_URL}/api/student/results/termly/${sessionId}/${termId}`,
    yearlyResults: (sessionId) => 
      `${API_BASE_URL}/api/student/results/yearly/${sessionId}`,
    accessStatus: `${API_BASE_URL}/api/student/results/access-status`,
    timetable: `${API_BASE_URL}/api/student/timetable`,
    examTimetable: `${API_BASE_URL}/api/student/exam-timetable`,
    attendance: (sessionId, termId) => 
      `${API_BASE_URL}/api/student/attendance/${sessionId}/${termId}`,
  },
};

// Helper function to build URL with dynamic parameters
export const buildUrl = (baseUrl, params = {}) => {
  const url = new URL(baseUrl);
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== null) {
      url.searchParams.append(key, params[key]);
    }
  });
  return url.toString();
};

// Helper function to get authorization header
export const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Helper function to get config with auth header
export const getAuthConfig = () => {
  return {
    headers: getAuthHeader(),
  };
};

// Helper to build full URL for uploaded files (photos, etc.)
export const getFileUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL}${path}`;
};

export default API_BASE_URL;
