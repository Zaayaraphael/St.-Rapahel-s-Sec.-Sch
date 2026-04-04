import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import session from 'express-session';
import connectDB from './config/database.js';
import {
  apiRateLimit,
  mongoSanitizeMiddleware,
  hppMiddleware,
  xssProtection,
  sessionTimeout,
  sqlInjectionDetection,
  securityEventLogger,
  securityLogger
} from './middleware/security.js';

const app = express();

// Connect to database only if not in test environment
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Trust proxy for accurate IP addresses behind reverse proxy
app.set('trust proxy', 1);

// CORS must be first — before rate limiting and other middleware
// so preflight OPTIONS requests are handled correctly
app.use(cors({
  origin: (origin, callback) => {
    // In production, allow all vercel.app origins + configured CLIENT_URL
    // Allow requests with no origin (mobile apps, curl, Postman, etc.)
    if (!origin) return callback(null, true);

    // Always allow localhost for development
    if (origin.includes('localhost')) return callback(null, true);

    // Allow any vercel.app subdomain (covers all preview + production deployments)
    if (origin.endsWith('.vercel.app')) return callback(null, true);

    // Allow explicitly configured client URL
    if (process.env.CLIENT_URL && origin === process.env.CLIENT_URL) return callback(null, true);

    // Log and reject unknown origins
    console.warn(`[CORS] Blocked origin: ${origin}`);
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200,
}));

// Handle ALL preflight requests explicitly before any other middleware
app.options('/(.*)', cors());

// Enhanced security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:", process.env.CLIENT_URL || 'http://localhost:5173', process.env.SERVER_URL || 'http://localhost:5000'],
      connectSrc: ["'self'", process.env.CLIENT_URL || 'http://localhost:5173'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: false,
}));

// Session configuration for CSRF protection
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    httpOnly: true, // Prevent XSS
    maxAge: parseInt(process.env.SESSION_TIMEOUT) || 30 * 60 * 1000, // 30 minutes
    sameSite: 'strict', // CSRF protection
  },
}));

// Rate limiting removed — not needed for this school management app

// Security middleware stack
app.use(mongoSanitizeMiddleware); // MongoDB injection prevention
app.use(hppMiddleware); // HTTP Parameter Pollution prevention
app.use(sqlInjectionDetection); // SQL injection detection
app.use(xssProtection); // XSS prevention
app.use(sessionTimeout()); // Session timeout

// Body parser middleware (after security middleware)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => securityLogger.info(message.trim())
    }
  }));
}

// Security event logging
app.use(securityEventLogger('general'));

// Static files for uploads with security headers
app.use('/uploads', (req, res, next) => {
  // Allow cross-origin image/file loading from the frontend
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
}, express.static('uploads', {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.pdf')) {
      res.setHeader('Content-Disposition', 'inline');
    } else {
      res.setHeader('Content-Disposition', 'attachment');
    }
  }
}));

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// Routes
import authRoutes from './routes/auth.js';
import landingRoutes from './routes/landing.js';
import adminRoutes from './routes/admin.js';
import admissionRoutes from './routes/admission.js';
import examRoutes from './routes/exam.js';
import teacherRoutes from './routes/teacher.js';
import studentRoutes from './routes/student.js';

app.use('/api/auth', authRoutes);
app.use('/api/landing', landingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admission', admissionRoutes);
app.use('/api/exam', examRoutes);
app.use('/api/teacher', teacherRoutes);
app.use('/api/student', studentRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  console.error(err.stack);
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  console.error(err.stack);
  process.exit(1);
});

export default app;
