import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  uploadScores,
  getScores,
  getStudentAverage,
  getClassStandings,
  uploadRatings,
  getRatings,
  uploadComments,
  getComments,
  uploadAttendance,
  getAttendance,
  createSession,
  getAllSessions,
  getSessionById,
  updateSession,
  updateTerm,
  deleteSession,
  deleteTerm,
  activateSession,
  deactivateSession,
  promoteStudents,
  generateResultSheet,
  generateCASheet,
  generateYearlyBroadsheet,
  generateTermlyBroadsheet,
  generateIndividualYearlyResult,
  createTimetable,
  getTimetables,
  getTimetableById,
  generateTimetablePDF,
  deleteTimetable,
  createSchemeOfWork,
  addWeeklyTopics,
  getSchemesOfWork,
  getSchemeOfWorkById,
  updateSchemeOfWork,
  deleteSchemeOfWork,
  generateSchemeOfWorkPDF,
  createExamTimetable,
  getExamTimetables,
  getExamTimetableById,
  generateExamTimetablePDF,
  deleteExamTimetable,
  assignTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getTasksByTeacher,
} from '../controllers/examController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Score upload and retrieval routes
router.post('/scores', authorize('Admin', 'Exam_Officer', 'Teacher'), uploadScores);
router.get('/scores/:classId/:subjectId/:termId/:sessionId', authorize('Admin', 'Exam_Officer', 'Teacher'), getScores);

// Student average calculation
router.get('/scores/average/:studentId/:termId/:sessionId', getStudentAverage);
router.get('/class-standings/:classId/:termId/:sessionId', authorize('Admin', 'Exam_Officer', 'Teacher'), getClassStandings);

// Rating upload and retrieval routes
router.post('/ratings', authorize('Admin', 'Exam_Officer', 'Teacher'), uploadRatings);
router.get('/ratings/:classId/:termId/:sessionId', authorize('Admin', 'Exam_Officer', 'Teacher'), getRatings);

// Class teacher comment upload and retrieval routes
router.post('/comments', authorize('Admin', 'Exam_Officer', 'Teacher'), uploadComments);
router.get('/comments/:classId/:termId/:sessionId', authorize('Admin', 'Exam_Officer', 'Teacher'), getComments);

// Attendance upload and retrieval routes
router.post('/attendance', authorize('Admin', 'Exam_Officer', 'Teacher'), uploadAttendance);
router.get('/attendance/:classId/:termId/:sessionId', authorize('Admin', 'Exam_Officer', 'Teacher', 'Student'), getAttendance);

// Session and term management routes
router.post('/sessions', authorize('Admin', 'Exam_Officer'), createSession);
router.get('/sessions', authorize('Admin', 'Exam_Officer', 'Teacher'), getAllSessions);
router.get('/sessions/:id', authorize('Admin', 'Exam_Officer', 'Teacher'), getSessionById);
router.put('/sessions/:id', authorize('Admin', 'Exam_Officer'), updateSession);
router.delete('/sessions/:id', authorize('Admin', 'Exam_Officer'), deleteSession);
router.put('/sessions/:id/activate', authorize('Admin', 'Exam_Officer'), activateSession);
router.put('/sessions/:id/deactivate', authorize('Admin', 'Exam_Officer'), deactivateSession);

// Term management routes
router.put('/terms/:id', authorize('Admin', 'Exam_Officer'), updateTerm);
router.delete('/terms/:id', authorize('Admin', 'Exam_Officer'), deleteTerm);

// Student promotion route
router.post('/promote', authorize('Admin', 'Exam_Officer'), promoteStudents);

// Result sheet generation route
router.get('/result/:studentId/:termId/:sessionId', authorize('Admin', 'Exam_Officer', 'Student'), generateResultSheet);

// CA sheet generation route
router.get('/ca-sheet/:classId/:termId/:sessionId', authorize('Admin', 'Exam_Officer'), generateCASheet);

// Yearly broadsheet generation route
router.get('/yearly-broadsheet/:classId/:sessionId', authorize('Admin', 'Exam_Officer'), generateYearlyBroadsheet);

// Termly broadsheet generation route (class-wide, single term)
router.get('/termly-broadsheet/:classId/:termId/:sessionId', authorize('Admin', 'Exam_Officer'), generateTermlyBroadsheet);

// Individual yearly result generation route
router.get('/individual-yearly-result/:studentId/:sessionId', authorize('Admin', 'Exam_Officer', 'Student'), generateIndividualYearlyResult);

// Timetable management routes
router.post('/timetable', authorize('Admin', 'Exam_Officer'), createTimetable);
router.get('/timetables', authorize('Admin', 'Exam_Officer', 'Teacher', 'Student'), getTimetables);
router.get('/timetable/:id', authorize('Admin', 'Exam_Officer', 'Teacher', 'Student'), getTimetableById);
router.get('/timetable/:id/pdf', authorize('Admin', 'Exam_Officer', 'Teacher', 'Student'), generateTimetablePDF);
router.delete('/timetable/:id', authorize('Admin', 'Exam_Officer'), deleteTimetable);

// Scheme of work management routes
router.post('/scheme-of-work', authorize('Admin', 'Exam_Officer'), createSchemeOfWork);
router.post('/scheme-of-work/:id/weeks', authorize('Admin', 'Exam_Officer', 'Teacher'), addWeeklyTopics);
router.get('/schemes-of-work', authorize('Admin', 'Exam_Officer', 'Teacher', 'Student'), getSchemesOfWork);
router.get('/scheme-of-work/:id', authorize('Admin', 'Exam_Officer', 'Teacher', 'Student'), getSchemeOfWorkById);
router.put('/scheme-of-work/:id', authorize('Admin', 'Exam_Officer', 'Teacher'), updateSchemeOfWork);
router.delete('/scheme-of-work/:id', authorize('Admin', 'Exam_Officer'), deleteSchemeOfWork);
router.get('/scheme-of-work/:id/pdf', authorize('Admin', 'Exam_Officer', 'Teacher', 'Student'), generateSchemeOfWorkPDF);

// Exam timetable management routes
router.post('/exam-timetable', authorize('Admin', 'Exam_Officer'), createExamTimetable);
router.get('/exam-timetables', authorize('Admin', 'Exam_Officer', 'Teacher', 'Student'), getExamTimetables);
router.get('/exam-timetable/:id', authorize('Admin', 'Exam_Officer', 'Teacher', 'Student'), getExamTimetableById);
router.get('/exam-timetable/:id/pdf', authorize('Admin', 'Exam_Officer', 'Teacher', 'Student'), generateExamTimetablePDF);
router.delete('/exam-timetable/:id', authorize('Admin', 'Exam_Officer'), deleteExamTimetable);

// Task assignment routes
router.post('/tasks', authorize('Admin', 'Exam_Officer'), assignTask);
router.get('/tasks', authorize('Admin', 'Exam_Officer', 'Teacher'), getAllTasks);
router.get('/tasks/:id', authorize('Admin', 'Exam_Officer', 'Teacher'), getTaskById);
router.put('/tasks/:id', authorize('Admin', 'Exam_Officer'), updateTask);
router.delete('/tasks/:id', authorize('Admin', 'Exam_Officer'), deleteTask);
router.get('/tasks/teacher/:staffId', authorize('Admin', 'Exam_Officer', 'Teacher'), getTasksByTeacher);

export default router;