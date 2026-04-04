import { validationResult } from 'express-validator';
import { securityLogger } from './security.js';

/**
 * Middleware to validate request using express-validator
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    // Log validation failures for security monitoring
    securityLogger.warn('Validation failed', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      url: req.originalUrl,
      method: req.method,
      errors: errors.array(),
    });

    console.error('[Validation Failed]', req.originalUrl, errors.array());
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  
  next();
};

/**
 * Enhanced validation with additional security checks
 */
export const secureValidate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array();
    
    // Check for potential security threats in validation errors
    const suspiciousPatterns = [
      /script/i,
      /javascript/i,
      /vbscript/i,
      /onload/i,
      /onerror/i,
      /eval/i,
      /expression/i,
    ];
    
    const hasSuspiciousContent = errorMessages.some(error => 
      suspiciousPatterns.some(pattern => 
        pattern.test(error.value) || pattern.test(error.msg)
      )
    );
    
    if (hasSuspiciousContent) {
      securityLogger.error('Suspicious content in validation error', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        url: req.originalUrl,
        method: req.method,
        errors: errorMessages,
      });
    } else {
      securityLogger.warn('Validation failed', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        url: req.originalUrl,
        method: req.method,
        errorCount: errorMessages.length,
      });
    }
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errorMessages.map(err => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  
  next();
};
