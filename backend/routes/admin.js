import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { updatePortalSettings } from '../controllers/landingController.js';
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

// All admin routes require authentication
router.use(authenticate);

// Shared read-only routes — accessible by all staff roles
const allStaff = authorize('Admin', 'Exam_Officer', 'Admission_Officer', 'Teacher');

router.get('/staff', allStaff, getAllStaff);
router.get('/staff/:id', allStaff, getStaffById);
router.get('/classes', allStaff, getAllClasses);
router.get('/classes/:id', allStaff, getClassById);
router.get('/subjects', allStaff, getAllSubjects);
router.get('/subjects/:id', allStaff, getSubjectById);
router.get('/sessions', allStaff, getAllSessions);
router.get('/sessions/:id', allStaff, getSessionById);

// Result access control — accessible by Admin and Exam Officer
const adminOrExam = authorize('Admin', 'Exam_Officer');
router.put('/result-access', adminOrExam, upload.any(), updateResultAccess);
router.get('/result-access', adminOrExam, getResultAccessStatus);

// All remaining routes require Admin role
router.use(authorize('Admin'));

// Landing page content management routes
router.post('/landing/gallery', upload.single('image'), uploadGalleryImage);
router.put('/landing/history', updateSchoolHistory);
router.put('/landing/statistics', updateStatistics);
router.put('/landing/portal-settings', updatePortalSettings);
router.post('/landing/staff-profile', postStaffProfile);
router.put('/landing/staff-profile/:id', updateStaffProfile);
router.delete('/landing/staff-profile/:id', removeStaffProfile);
router.post('/landing/background', upload.single('image'), uploadBackgroundImage);

// Staff management routes
router.post('/staff', upload.single('photo'), registerStaff);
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
router.put('/subjects/:id', updateSubject);
router.delete('/subjects/:id', deleteSubject);

// Class management routes
router.post('/classes', createClass);
router.put('/classes/:id', updateClass);
router.delete('/classes/:id', deleteClass);

// Session and term management routes
router.post('/sessions', createSession);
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

// Contact messages, admission requests, job applications
router.get('/contact-messages', getContactMessages);
router.get('/admission-requests', getAdmissionRequests);
router.get('/job-applications', getJobApplications);
router.put('/contact-messages/:id', updateContactMessageStatus);
router.put('/admission-requests/:id', updateAdmissionRequestStatus);
router.put('/job-applications/:id', updateJobApplicationStatus);

export default router;
