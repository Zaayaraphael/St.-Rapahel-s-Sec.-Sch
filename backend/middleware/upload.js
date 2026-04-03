import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { validateFileUpload, uploadRateLimit, securityLogger } from './security.js';

// Ensure upload directories exist
const uploadDirs = ['uploads/photos', 'uploads/gallery', 'uploads/cvs', 'uploads/backgrounds'];
uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Enhanced file filter with security checks
const fileFilter = (req, file, cb) => {
  try {
    // Log file upload attempts
    securityLogger.info('File upload attempt', {
      ip: req.ip,
      filename: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    });

    // Check for null bytes (potential security threat)
    if (file.originalname.includes('\0')) {
      securityLogger.warn('Null byte in filename detected', {
        ip: req.ip,
        filename: file.originalname,
      });
      return cb(new Error('Invalid filename'), false);
    }

    // Check filename length
    if (file.originalname.length > 255) {
      securityLogger.warn('Filename too long', {
        ip: req.ip,
        filename: file.originalname,
        length: file.originalname.length,
      });
      return cb(new Error('Filename too long'), false);
    }

    // Allowed file types
    const allowedTypes = {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/gif': ['.gif'],
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    };

    if (!allowedTypes[file.mimetype]) {
      securityLogger.warn('Disallowed file type', {
        ip: req.ip,
        filename: file.originalname,
        mimetype: file.mimetype,
      });
      return cb(new Error('File type not allowed'), false);
    }

    // Verify file extension matches MIME type
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (!allowedTypes[file.mimetype].includes(fileExt)) {
      securityLogger.warn('File extension mismatch', {
        ip: req.ip,
        filename: file.originalname,
        mimetype: file.mimetype,
        extension: fileExt,
      });
      return cb(new Error('File extension does not match type'), false);
    }

    cb(null, true);
  } catch (error) {
    securityLogger.error('File filter error', {
      error: error.message,
      ip: req.ip,
      filename: file.originalname,
    });
    cb(error, false);
  }
};

// Secure filename generation
const generateSecureFilename = (originalname) => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const ext = path.extname(originalname).toLowerCase();
  
  // Remove any potentially dangerous characters
  const safeName = originalname
    .replace(ext, '')
    .replace(/[^a-zA-Z0-9]/g, '_')
    .substring(0, 50); // Limit length
  
  return `${timestamp}_${randomString}_${safeName}${ext}`;
};

// Storage configuration with security enhancements
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/';
    
    // Determine upload path based on field name
    switch (file.fieldname) {
      case 'photo':
        uploadPath += 'photos/';
        break;
      case 'galleryImage':
        uploadPath += 'gallery/';
        break;
      case 'cv':
        uploadPath += 'cvs/';
        break;
      case 'backgroundImage':
        uploadPath += 'backgrounds/';
        break;
      default:
        uploadPath += 'misc/';
    }
    
    // Ensure directory exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    try {
      const secureFilename = generateSecureFilename(file.originalname);
      
      securityLogger.info('File upload processed', {
        ip: req.ip,
        originalName: file.originalname,
        secureFilename,
        mimetype: file.mimetype,
      });
      
      cb(null, secureFilename);
    } catch (error) {
      securityLogger.error('Filename generation error', {
        error: error.message,
        ip: req.ip,
        originalName: file.originalname,
      });
      cb(error);
    }
  },
});

// Create multer instance with enhanced security
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB default
    files: 5, // Maximum 5 files per request
    fields: 10, // Maximum 10 non-file fields
    fieldNameSize: 50, // Maximum field name size
    fieldSize: 1024 * 1024, // Maximum field value size (1MB)
  },
});

// Error handling middleware for multer
export const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    securityLogger.warn('Multer upload error', {
      error: error.message,
      code: error.code,
      ip: req.ip,
      url: req.originalUrl,
    });

    let message = 'File upload error';
    
    switch (error.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'File too large';
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Too many files';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected file field';
        break;
      case 'LIMIT_PART_COUNT':
        message = 'Too many parts';
        break;
      case 'LIMIT_FIELD_KEY':
        message = 'Field name too long';
        break;
      case 'LIMIT_FIELD_VALUE':
        message = 'Field value too long';
        break;
      case 'LIMIT_FIELD_COUNT':
        message = 'Too many fields';
        break;
    }
    
    return res.status(400).json({
      success: false,
      message,
    });
  }
  
  if (error) {
    securityLogger.error('Upload error', {
      error: error.message,
      ip: req.ip,
      url: req.originalUrl,
    });
    
    return res.status(400).json({
      success: false,
      message: error.message || 'Upload failed',
    });
  }
  
  next();
};

// Middleware combinations for different upload types
export const uploadPhoto = [
  uploadRateLimit,
  upload.single('photo'),
  handleUploadError,
  validateFileUpload(['image/jpeg', 'image/png', 'image/gif'], 5 * 1024 * 1024),
];

export const uploadGallery = [
  uploadRateLimit,
  upload.single('galleryImage'),
  handleUploadError,
  validateFileUpload(['image/jpeg', 'image/png', 'image/gif'], 5 * 1024 * 1024),
];

export const uploadCV = [
  uploadRateLimit,
  upload.single('cv'),
  handleUploadError,
  validateFileUpload(['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'], 10 * 1024 * 1024),
];

export const uploadBackground = [
  uploadRateLimit,
  upload.single('backgroundImage'),
  handleUploadError,
  validateFileUpload(['image/jpeg', 'image/png'], 10 * 1024 * 1024),
];
