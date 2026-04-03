import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  // Student admission
  admitStudent,
  
  // Student management
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  searchStudents,
  
  // Class-based retrieval
  getStudentsByClass,
  getGraduatedStudents,
  
  // Admission letter
  generateAdmissionLetter,
  
  // Admission requests
  getAdmissionRequests,
  updateAdmissionRequestStatus,
} from '../controllers/admissionController.js';

const router = express.Router();

// All admission routes require authentication
router.use(authenticate);

// Read-only student routes — accessible by all staff roles (Exam, Teacher, etc.)
const allStaff = authorize('Admission_Officer', 'Admin', 'Exam_Officer', 'Teacher');
router.get('/students/class/:classId', allStaff, getStudentsByClass);
router.get('/students/search', allStaff, searchStudents);
router.get('/students/graduated', allStaff, getGraduatedStudents);
router.get('/students', allStaff, getAllStudents);
router.get('/students/:id', allStaff, getStudentById);

// Write operations — Admission_Officer and Admin only
router.use(authorize('Admission_Officer', 'Admin'));

// Student admission
router.post('/students', upload.single('photo'), admitStudent);
router.put('/students/:id', upload.single('photo'), updateStudent);
router.delete('/students/:id', deleteStudent);

// Admission letter
router.get('/letter/:studentId', generateAdmissionLetter);

// Admission requests
router.get('/requests', getAdmissionRequests);
router.put('/requests/:id', updateAdmissionRequestStatus);

export default router;
