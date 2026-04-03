import express from 'express';
import {
  getStudentProfile,
  getTermlyResults,
  getYearlyResults,
  getResultAccessStatus,
  getClassTimetable,
  getExamTimetable,
  getAttendanceRecord,
} from '../controllers/studentController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// Apply student authorization to all routes
router.use(authorize('Student'));

// @route   GET /api/student/profile
// @desc    Get student profile
// @access  Private (Student only)
router.get('/profile', getStudentProfile);

// @route   GET /api/student/results/termly/:sessionId/:termId
// @desc    Get student termly results
// @access  Private (Student only)
router.get('/results/termly/:sessionId/:termId', getTermlyResults);

// @route   GET /api/student/results/yearly/:sessionId
// @desc    Get student yearly results
// @access  Private (Student only)
router.get('/results/yearly/:sessionId', getYearlyResults);

// @route   GET /api/student/results/access-status
// @desc    Check result printing access status
// @access  Private (Student only)
router.get('/results/access-status', getResultAccessStatus);

// @route   GET /api/student/timetable
// @desc    Get class timetable for student
// @access  Private (Student only)
router.get('/timetable', getClassTimetable);

// @route   GET /api/student/exam-timetable
// @desc    Get exam timetable for student
// @access  Private (Student only)
router.get('/exam-timetable', getExamTimetable);

// @route   GET /api/student/attendance/:sessionId/:termId
// @desc    Get student attendance record
// @access  Private (Student only)
router.get('/attendance/:sessionId/:termId', getAttendanceRecord);

export default router;