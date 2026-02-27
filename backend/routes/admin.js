import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  // Landing page content management
  uploadGalleryImage,
  updateSchoolHistory,
  updateStatistics,
  postStaffProfile,
  updateStaffProfile,
  removeStaffProfile,
  uploadBackgroundImage,
  
  // Staff management
  registerStaff,
  getAllStaff,
  getStaffById,
  updateStaff,
  deleteStaff,
  
  // Student management
  registerStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  
  // Subject management
  createSubject,
  getAllSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
  
  // Class management
  createClass,
  getAllClasses,
  getClassById,
  updateClass,
  deleteClass,
  
  // Session and term management
  createSession,
  getAllSessions,
  getSessionById,
  updateSession,
  deleteSession,
  activateSession,
  deactivateSession,
  
  // Task assignment
  assignTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  
  // Analytics
  getAnalytics,
  
  // Result access control
  updateResultAccess,
  getResultAccessStatus,
  
  // Contact messages, admission requests, job applications
  getContactMessages,
  getAdmissionRequests,
  getJobApplications,
  updateContactMessageStatus,
  updateAdmissionRequestStatus,
  updateJobApplicationStatus,
} from '../controllers/adminController.js';

const router = express.Router();

// All admin routes require authentication and Admin role
router.use(authenticate);
router.use(authorize('Admin'));

// Landing page content management routes
router.post('/landing/gallery', upload.single('image'), uploadGalleryImage);
router.put('/landing/history', updateSchoolHistory);
router.put('/landing/statistics', updateStatistics);
router.post('/landing/staff-profile', postStaffProfile);
router.put('/landing/staff-profile/:id', updateStaffProfile);
router.delete('/landing/staff-profile/:id', removeStaffProfile);
router.post('/landing/background', upload.single('image'), uploadBackgroundImage);

// Staff management routes
router.post('/staff', upload.single('photo'), registerStaff);
router.get('/staff', getAllStaff);
router.get('/staff/:id', getStaffById);
router.put('/staff/:id', upload.single('photo'), updateStaff);
router.delete('/staff/:id', deleteStaff);

// Student management routes
router.post('/students', upload.single('photo'), registerStudent);
router.get('/students', getAllStudents);
router.get('/students/:id', getStudentById);
router.put('/students/:id', upload.single('photo'), updateStudent);
router.delete('/students/:id', deleteStudent);

// Subject management routes
router.post('/subjects', createSubject);
router.get('/subjects', getAllSubjects);
router.get('/subjects/:id', getSubjectById);
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

// Class management routes
router.post('/classes', createClass);
router.get('/classes', getAllClasses);
router.get('/classes/:id', getClassById);
router.put('/classes/:id', updateClass);
router.delete('/classes/:id', deleteClass);

// Session and term management routes
router.post('/sessions', createSession);
router.get('/sessions', getAllSessions);
router.get('/sessions/:id', getSessionById);
router.put('/sessions/:id', updateSession);
router.delete('/sessions/:id', deleteSession);
router.put('/sessions/:id/activate', activateSession);
router.put('/sessions/:id/deactivate', deactivateSession);

// Task assignment routes
router.post('/tasks', assignTask);
router.get('/tasks', getAllTasks);
router.get('/tasks/:id', getTaskById);
router.put('/tasks/:id', updateTask);
router.delete('/tasks/:id', deleteTask);

// Analytics route
router.get('/analytics', getAnalytics);

// Result access control routes
router.put('/result-access', updateResultAccess);
router.get('/result-access', getResultAccessStatus);

// Contact messages, admission requests, job applications
router.get('/contact-messages', getContactMessages);
router.get('/admission-requests', getAdmissionRequests);
router.get('/job-applications', getJobApplications);
router.put('/contact-messages/:id', updateContactMessageStatus);
router.put('/admission-requests/:id', updateAdmissionRequestStatus);
router.put('/job-applications/:id', updateJobApplicationStatus);

export default router;
