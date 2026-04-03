import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  getAssignedTasks,
  getTimetables,
  getSchemes,
  getExamTimetables,
} from '../controllers/teacherController.js';

// Import exam controller functions that teachers need access to
import {
  uploadScores,
  getScores,
  uploadRatings,
  getRatings,
  uploadComments,
  getComments,
  uploadAttendance,
  getAttendance,
  getTimetableById,
  generateTimetablePDF,
  getSchemeOfWorkById,
  generateSchemeOfWorkPDF,
  getExamTimetableById,
  generateExamTimetablePDF,
} from '../controllers/examController.js';

const router = express.Router();

// All routes require authentication and Teacher role
router.use(authenticate);
router.use(authorize('Teacher'));

// Teacher-specific task management
router.get('/tasks', getAssignedTasks);

// Score upload and retrieval (teachers can upload scores for their assigned subjects)
router.post('/scores', uploadScores);
router.get('/scores/:classId/:subjectId/:termId/:sessionId', getScores);

// Rating upload and retrieval (teachers can upload ratings for their assigned classes)
router.post('/ratings', uploadRatings);
router.get('/ratings/:classId/:termId/:sessionId', getRatings);

// Class teacher comment upload and retrieval (teachers can upload comments for their assigned classes)
router.post('/comments', uploadComments);
router.get('/comments/:classId/:termId/:sessionId', getComments);

// Attendance upload and retrieval (teachers can upload attendance for their assigned classes)
router.post('/attendance', uploadAttendance);
router.get('/attendance/:classId/:termId/:sessionId', getAttendance);

// Timetable viewing
router.get('/timetables', getTimetables);
router.get('/timetable/:id', getTimetableById);
router.get('/timetable/:id/pdf', generateTimetablePDF);

// Scheme of work viewing
router.get('/schemes', getSchemes);
router.get('/scheme/:id', getSchemeOfWorkById);
router.get('/scheme/:id/pdf', generateSchemeOfWorkPDF);

// Exam timetable viewing
router.get('/exam-timetables', getExamTimetables);
router.get('/exam-timetable/:id', getExamTimetableById);
router.get('/exam-timetable/:id/pdf', generateExamTimetablePDF);

export default router;