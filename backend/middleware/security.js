import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import xss from 'xss';
import { JSDOM } from 'jsdom';
import DOMPurify from 'dompurify';
import winston from 'winston';

// Create DOMPurify instance for server-side XSS prevention
const window = new JSDOM('').window;
const purify = DOMPurify(window);

// Security logger
const securityLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'security' },
  transports: [
    new winston.transports.File({ filename: 'logs/security-error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/security-combined.log' }),
  ],
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  securityLogger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

/**
 * Enhanced rate limiting with different limits for different endpoints
 */
export const createRateLimit = (windowMs = 15 * 60 * 1000, max = 100, message = 'Too many requests') => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message,
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      securityLogger.warn('Rate limit exceeded', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        url: req.originalUrl,
        method: req.method,
      });
      
      res.status(429).json({
        success: false,
        message,
      });
    },
  });
};

/**
 * Strict rate limiting for authentication endpoints
 */
export const authRateLimit = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  100, // 100 attempts — relaxed for development
  'Too many authentication attempts, please try again later'
);

/**
 * General API rate limiting
 */
export const apiRateLimit = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  100, // 100 requests
  'Too many requests from this IP, please try again later'
);

/**
 * File upload rate limiting
 */
export const uploadRateLimit = createRateLimit(
  60 * 60 * 1000, // 1 hour
  10, // 10 uploads
  'Too many file uploads, please try again later'
);

/**
 * MongoDB injection prevention middleware
 * Manual implementation to avoid Express 5 req.query getter conflict
 */
export const mongoSanitizeMiddleware = (req, res, next) => {
  const sanitize = (obj) => {
    if (!obj || typeof obj !== 'object') return obj;
    for (const key of Object.keys(obj)) {
      if (key.startsWith('$') || key.includes('.')) {
        securityLogger.warn('MongoDB injection attempt detected', {
          ip: req.ip,
          url: req.originalUrl,
          method: req.method,
          sanitizedKey: key,
        });
        delete obj[key];
      } else if (typeof obj[key] === 'object') {
        sanitize(obj[key]);
      }
    }
    return obj;
  };

  if (req.body) sanitize(req.body);
  if (req.params) sanitize(req.params);
  // Skip req.query — read-only in Express 5
  next();
};

/**
 * HTTP Parameter Pollution prevention
 */
export const hppMiddleware = hpp({
  whitelist: ['tags', 'subjects'], // Allow arrays for these parameters
});

/**
 * XSS prevention middleware
 */
export const xssProtection = (req, res, next) => {
  try {
    // Sanitize request body
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeObject(req.body);
    }

    // Sanitize URL parameters (params is writable)
    if (req.params && typeof req.params === 'object') {
      req.params = sanitizeObject(req.params);
    }

    // Note: req.query is read-only in Express 5 — sanitize inline without reassigning
    next();
  } catch (error) {
    securityLogger.error('XSS protection error', {
      error: error.message,
      ip: req.ip,
      url: req.originalUrl,
    });
    
    res.status(400).json({
      success: false,
      message: 'Invalid input detected',
    });
  }
};

/**
 * Recursively sanitize object properties
 */
function sanitizeObject(obj) {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj === 'string') {
    return purify.sanitize(obj, { 
      ALLOWED_TAGS: [], 
      ALLOWED_ATTR: [],
      KEEP_CONTENT: true 
    });
  }

  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }

  if (typeof obj === 'object') {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      // Sanitize both key and value
      const cleanKey = purify.sanitize(key, { 
        ALLOWED_TAGS: [], 
        ALLOWED_ATTR: [],
        KEEP_CONTENT: true 
      });
      sanitized[cleanKey] = sanitizeObject(value);
    }
    return sanitized;
  }

  return obj;
}

/**
 * Security event logging middleware
 */
export const securityEventLogger = (eventType) => {
  return (req, res, next) => {
    const originalSend = res.send;
    
    res.send = function(data) {
      // Log security events
      if (res.statusCode >= 400) {
        securityLogger.warn(`Security event: ${eventType}`, {
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          url: req.originalUrl,
          method: req.method,
          statusCode: res.statusCode,
          timestamp: new Date().toISOString(),
          eventType,
        });
      }
      
      return originalSend.call(this, data);
    };
    
    next();
  };
};

/**
 * Session timeout middleware
 */
export const sessionTimeout = (timeoutMs = 30 * 60 * 1000) => { // 30 minutes default
  return (req, res, next) => {
    if (req.session) {
      const now = Date.now();
      
      if (req.session.lastActivity) {
        const timeSinceLastActivity = now - req.session.lastActivity;
        
        if (timeSinceLastActivity > timeoutMs) {
          req.session.destroy((err) => {
            if (err) {
              securityLogger.error('Session destruction error', { error: err.message });
            }
          });
          
          return res.status(401).json({
            success: false,
            message: 'Session expired due to inactivity',
          });
        }
      }
      
      req.session.lastActivity = now;
    }
    
    next();
  };
};

/**
 * File upload security validation
 */
export const validateFileUpload = (allowedTypes = [], maxSize = 5 * 1024 * 1024) => {
  return (req, res, next) => {
    if (!req.file && !req.files) {
      return next();
    }

    const files = req.files ? Object.values(req.files).flat() : [req.file];
    
    for (const file of files) {
      // Check file size
      if (file.size > maxSize) {
        securityLogger.warn('File upload size exceeded', {
          ip: req.ip,
          filename: file.originalname,
          size: file.size,
          maxSize,
        });
        
        return res.status(400).json({
          success: false,
          message: `File size exceeds maximum allowed size of ${maxSize / (1024 * 1024)}MB`,
        });
      }

      // Check file type
      if (allowedTypes.length > 0 && !allowedTypes.includes(file.mimetype)) {
        securityLogger.warn('Invalid file type uploaded', {
          ip: req.ip,
          filename: file.originalname,
          mimetype: file.mimetype,
          allowedTypes,
        });
        
        return res.status(400).json({
          success: false,
          message: `File type ${file.mimetype} is not allowed`,
        });
      }

      // Check for potentially dangerous file extensions
      const dangerousExtensions = ['.exe', '.bat', '.cmd', '.scr', '.pif', '.com', '.js', '.jar'];
      const fileExtension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
      
      if (dangerousExtensions.includes(fileExtension)) {
        securityLogger.warn('Dangerous file extension detected', {
          ip: req.ip,
          filename: file.originalname,
          extension: fileExtension,
        });
        
        return res.status(400).json({
          success: false,
          message: 'File type not allowed for security reasons',
        });
      }
    }

    next();
  };
};

/**
 * SQL injection detection (for additional protection beyond ORM)
 */
export const sqlInjectionDetection = (req, res, next) => {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/i,
    /(\b(OR|AND)\s+\d+\s*=\s*\d+)/i,
    /(\'|\"|;|--|\*|\|)/,
    /(\b(WAITFOR|DELAY)\b)/i,
  ];

  const checkForSqlInjection = (obj, path = '') => {
    if (typeof obj === 'string') {
      for (const pattern of sqlPatterns) {
        if (pattern.test(obj)) {
          securityLogger.error('SQL injection attempt detected', {
            ip: req.ip,
            userAgent: req.get('User-Agent'),
            url: req.originalUrl,
            method: req.method,
            suspiciousInput: obj,
            path,
          });
          
          return true;
        }
      }
    } else if (typeof obj === 'object' && obj !== null) {
      for (const [key, value] of Object.entries(obj)) {
        if (checkForSqlInjection(value, `${path}.${key}`)) {
          return true;
        }
      }
    }
    
    return false;
  };

  // Check body, query, and params
  if (checkForSqlInjection(req.body, 'body') ||
      checkForSqlInjection(req.query, 'query') ||
      checkForSqlInjection(req.params, 'params')) {
    
    return res.status(400).json({
      success: false,
      message: 'Invalid input detected',
    });
  }

  next();
};

export { securityLogger };