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

// All admission routes require authentication and Admission_Officer or Admin role
router.use(authenticate);
router.use(authorize('Admission_Officer', 'Admin'));

// Student admission
router.post('/students', upload.single('photo'), admitStudent);

// Student management
router.get('/students/search', searchStudents); // Must come before :id route
router.get('/students/graduated', getGraduatedStudents); // Must come before :id route
router.get('/students/class/:classId', getStudentsByClass); // Must come before general :id route
router.get('/students', getAllStudents);
router.get('/students/:id', getStudentById);
router.put('/students/:id', upload.single('photo'), updateStudent);
router.delete('/students/:id', deleteStudent);

// Admission letter
router.get('/letter/:studentId', generateAdmissionLetter);

// Admission requests
router.get('/requests', getAdmissionRequests);
router.put('/requests/:id', updateAdmissionRequestStatus);

export default router;
