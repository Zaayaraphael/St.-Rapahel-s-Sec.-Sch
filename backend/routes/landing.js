import express from 'express';
import {
  getSchoolInfo,
  getGalleryImages,
  getBackgroundImages,
  getStaffProfiles,
  getStatistics,
  submitContactForm,
  submitAdmissionRequest,
  submitJobApplication,
} from '../controllers/landingController.js';
import { body } from 'express-validator';
import { validate } from '../middleware/validator.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// Configure multer for CV uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/cvs';
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'cv-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  // Accept only PDF and DOC files
  const allowedTypes = /pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and DOC files are allowed for CV upload'));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter,
});

// Validation rules
const contactFormValidation = [
  body('senderName')
    .notEmpty()
    .withMessage('Name is required')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('senderEmail')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('senderPhone')
    .optional()
    .trim()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Please provide a valid phone number'),
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Message must be between 10 and 1000 characters'),
];

const admissionRequestValidation = [
  body('studentName')
    .notEmpty()
    .withMessage('Student name is required')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Student name must be between 2 and 100 characters'),
  body('dateOfBirth')
    .notEmpty()
    .withMessage('Date of birth is required')
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('parentName')
    .notEmpty()
    .withMessage('Parent name is required')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Parent name must be between 2 and 100 characters'),
  body('parentPhone')
    .notEmpty()
    .withMessage('Parent phone is required')
    .trim()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Please provide a valid phone number'),
  body('parentEmail')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('classApplyingFor')
    .notEmpty()
    .withMessage('Class applying for is required')
    .trim(),
  body('previousSchool')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Previous school name must not exceed 200 characters'),
];

const jobApplicationValidation = [
  body('applicantName')
    .notEmpty()
    .withMessage('Applicant name is required')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Applicant name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('phoneNumber')
    .notEmpty()
    .withMessage('Phone number is required')
    .trim()
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Please provide a valid phone number'),
  body('qualification')
    .notEmpty()
    .withMessage('Qualification is required')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Qualification must be between 2 and 200 characters'),
  body('positionApplyingFor')
    .notEmpty()
    .withMessage('Position applying for is required')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Position must be between 2 and 100 characters'),
  body('yearsOfExperience')
    .notEmpty()
    .withMessage('Years of experience is required')
    .isInt({ min: 0, max: 50 })
    .withMessage('Years of experience must be a number between 0 and 50'),
];

// Routes
router.get('/info', getSchoolInfo);
router.get('/gallery', getGalleryImages);
router.get('/backgrounds', getBackgroundImages);
router.get('/staff', getStaffProfiles);
router.get('/statistics', getStatistics);
router.post('/contact', contactFormValidation, validate, submitContactForm);
router.post('/admission-request', admissionRequestValidation, validate, submitAdmissionRequest);
router.post('/job-application', upload.single('cv'), jobApplicationValidation, validate, submitJobApplication);

export default router;
