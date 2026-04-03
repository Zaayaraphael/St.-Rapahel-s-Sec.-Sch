import https from 'https';
import fs from 'fs';
import path from 'path';

/**
 * HTTPS configuration for production
 */
export const createHttpsServer = (app) => {
  if (process.env.NODE_ENV !== 'production' || process.env.HTTPS_ENABLED !== 'true') {
    return null;
  }

  try {
    const sslOptions = {
      key: fs.readFileSync(process.env.SSL_KEY_PATH),
      cert: fs.readFileSync(process.env.SSL_CERT_PATH),
    };

    return https.createServer(sslOptions, app);
  } catch (error) {
    console.error('HTTPS configuration error:', error.message);
    console.log('Falling back to HTTP server');
    return null;
  }
};

/**
 * Middleware to redirect HTTP to HTTPS in production
 */
export const httpsRedirect = (req, res, next) => {
  if (process.env.NODE_ENV === 'production' && 
      process.env.HTTPS_ENABLED === 'true' && 
      !req.secure && 
      req.get('x-forwarded-proto') !== 'https') {
    
    return res.redirect(301, `https://${req.get('host')}${req.url}`);
  }
  
  next();
};

/**
 * Security headers middleware for HTTPS
 */
export const httpsSecurityHeaders = (req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    // Strict Transport Security
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    
    // Upgrade insecure requests
    res.setHeader('Content-Security-Policy', 'upgrade-insecure-requests');
  }
  
  next();
};