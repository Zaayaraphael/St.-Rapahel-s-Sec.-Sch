import express from 'express';
import {
  staffLogin,
  studentLogin,
  logout,
  changePassword,
  verifySession,
  getProfile,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validator.js';
import { authRateLimit, securityEventLogger } from '../middleware/security.js';

const router = express.Router();

// Apply strict rate limiting to authentication routes
router.use(authRateLimit);
router.use(securityEventLogger('authentication'));

// Validation rules
const staffLoginValidation = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

const studentLoginValidation = [
  body('studentId')
    .notEmpty()
    .withMessage('Student ID is required')
    .matches(/^AAA\/\d{4}\/\d{3}$/)
    .withMessage('Student ID must be in format AAA/YYYY/NNN'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters'),
  body('confirmNewPassword')
    .notEmpty()
    .withMessage('Confirm new password is required')
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage('Passwords do not match'),
];

// Routes
router.post('/login/staff', staffLoginValidation, validate, staffLogin);
router.post('/login/student', studentLoginValidation, validate, studentLogin);
router.post('/logout', authenticate, logout);
router.post('/change-password', authenticate, changePasswordValidation, validate, changePassword);
router.get('/verify-session', authenticate, verifySession);
router.get('/profile', authenticate, getProfile);

export default router;
