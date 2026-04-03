# Centralized API Configuration - Implementation Summary

## Overview
A centralized API configuration system has been created for the frontend to replace hardcoded `localhost:5000` URLs throughout the application. This makes the application environment-aware and production-ready.

## Files Created

### 1. Configuration Files
- **`frontend/src/config/api.js`** - Main API configuration file
  - Exports `API_BASE_URL` from environment variables
  - Provides `API_ENDPOINTS` object with all predefined endpoints
  - Includes helper functions: `buildUrl()`, `getAuthHeader()`, `getAuthConfig()`

### 2. Environment Files
- **`frontend/.env.development`** - Development environment configuration
  - `VITE_API_URL=http://localhost:5000`
  
- **`frontend/.env.production`** - Production environment configuration
  - `VITE_API_URL=https://your-production-api.com` (to be updated)
  
- **`frontend/.env.example`** - Example environment file for reference

### 3. Documentation
- **`frontend/API_CONFIGURATION_GUIDE.md`** - Comprehensive usage guide
  - Usage examples
  - Migration guide
  - Available endpoints
  - Helper functions
  - Deployment instructions
  - Troubleshooting tips

### 4. Updated Files
- **`frontend/.gitignore`** - Added environment file patterns
- **`frontend/src/pages/ContactPage.jsx`** - Updated as example implementation

## Key Features

### 1. Environment-Aware Configuration
```javascript
// Automatically uses the correct URL based on environment
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
```

### 2. Predefined Endpoints
```javascript
import { API_ENDPOINTS } from '../config/api';

// Simple usage
axios.get(API_ENDPOINTS.landing.info);

// Dynamic endpoints
axios.get(API_ENDPOINTS.exam.getScores(classId, subjectId, termId, sessionId));
```

### 3. Authentication Helpers
```javascript
import { getAuthConfig } from '../config/api';

// Automatically includes Authorization header
axios.get(API_ENDPOINTS.admin.students, getAuthConfig());
```

### 4. URL Building Helper
```javascript
import { buildUrl } from '../config/api';

const url = buildUrl(baseUrl, { q: 'search', limit: 10 });
```

## Available Endpoint Categories

1. **Authentication** - Login, logout, profile, password change
2. **Landing Page** - Info, gallery, staff, statistics, contact, applications
3. **Admin** - Full system management endpoints
4. **Admission Officer** - Student admission and management
5. **Exam Officer** - Scores, ratings, comments, attendance, documents
6. **Teacher** - Task execution and document access
7. **Student** - Profile, results, timetables, attendance viewing

## Migration Path

### Before (Hardcoded)
```javascript
await axios.post('http://localhost:5000/api/landing/contact', data);
```

### After (Centralized)
```javascript
import { API_ENDPOINTS } from '../config/api';
await axios.post(API_ENDPOINTS.landing.contact, data);
```

## Benefits

1. **Single Source of Truth** - All API URLs in one place
2. **Environment Flexibility** - Easy switching between dev/staging/production
3. **Type Safety** - Predefined endpoints reduce typos
4. **Maintainability** - Update URLs in one place, not scattered across files
5. **Production Ready** - Simple deployment with environment variables
6. **Security** - Sensitive URLs not hardcoded in source code

## Deployment Instructions

### Development
```bash
npm run dev
# Uses .env.development automatically
```

### Production
1. Update `frontend/.env.production` with actual production API URL:
   ```env
   VITE_API_URL=https://api.straphaels-school.com
   ```

2. Build for production:
   ```bash
   npm run build
   # Uses .env.production
   ```

3. Deploy the `dist` folder to your hosting service

## Next Steps

To complete the migration across the entire application:

1. **Update all components** that currently use hardcoded URLs:
   - `frontend/src/pages/LandingPage.jsx`
   - `frontend/src/pages/AdminDashboard.jsx`
   - `frontend/src/pages/AdmissionOfficerDashboard.jsx`
   - `frontend/src/components/StaffLoginModal.jsx`
   - `frontend/src/components/StudentLoginModal.jsx`
   - `frontend/src/components/AdmissionRequestModal.jsx`
   - `frontend/src/components/JobApplicationModal.jsx`
   - All admin components in `frontend/src/components/admin/`
   - All admission components in `frontend/src/components/admission/`

2. **Search and replace pattern**:
   - Find: `'http://localhost:5000/api/`
   - Replace with appropriate `API_ENDPOINTS` usage

3. **Test thoroughly**:
   - Test in development mode
   - Test production build locally
   - Test with actual production API

4. **Update backend documentation** to reference environment variables

## Example Component Update

See `frontend/src/pages/ContactPage.jsx` for a complete example of the migration.

## Environment Variable Security

- ✅ `.env.development` and `.env.production` are tracked in git (no secrets)
- ✅ `.env.local` and `.env.*.local` are ignored by git (for local overrides)
- ✅ Only `VITE_` prefixed variables are exposed to client
- ⚠️ Never put API keys or secrets in `VITE_` variables (they're public)

## Backend Configuration

The backend already uses environment variables correctly:
- `backend/.env` contains `PORT=5000` and `MONGODB_URI`
- For production, update these values in your hosting environment
- No code changes needed in backend

## Summary

The centralized API configuration system is now in place and ready to use. It provides a clean, maintainable way to manage API endpoints across different environments. The example implementation in `ContactPage.jsx` demonstrates the pattern, and the comprehensive guide in `API_CONFIGURATION_GUIDE.md` provides all the information needed to migrate the rest of the application.

**Status:** ✅ Configuration system implemented and documented
**Next:** Migrate remaining components to use centralized configuration
