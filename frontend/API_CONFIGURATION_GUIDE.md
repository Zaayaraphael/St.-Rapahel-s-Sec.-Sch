# API Configuration Guide

## Overview

This guide explains how to use the centralized API configuration in the frontend application. The configuration eliminates hardcoded URLs and makes it easy to switch between development and production environments.

## Files Structure

```
frontend/
├── src/
│   └── config/
│       └── api.js              # Centralized API configuration
├── .env.development            # Development environment variables
├── .env.production             # Production environment variables
├── .env.example                # Example environment file
└── API_CONFIGURATION_GUIDE.md  # This file
```

## Environment Variables

### Development (.env.development)
```env
VITE_API_URL=http://localhost:5000
```

### Production (.env.production)
```env
VITE_API_URL=https://your-production-api.com
```

**Note:** Vite requires environment variables to be prefixed with `VITE_` to be exposed to the client.

## Usage Examples

### Basic Usage

```javascript
import { API_BASE_URL } from '../config/api';
import axios from 'axios';

// Simple GET request
const response = await axios.get(`${API_BASE_URL}/api/landing/info`);
```

### Using Predefined Endpoints

```javascript
import { API_ENDPOINTS } from '../config/api';
import axios from 'axios';

// Landing page info
const response = await axios.get(API_ENDPOINTS.landing.info);

// Staff login
const loginResponse = await axios.post(API_ENDPOINTS.auth.loginStaff, {
  email: 'user@example.com',
  password: 'password123'
});
```

### Using Dynamic Endpoints

```javascript
import { API_ENDPOINTS } from '../config/api';
import axios from 'axios';

// Get admission letter for a specific student
const studentId = '507f1f77bcf86cd799439011';
const response = await axios.get(API_ENDPOINTS.admission.letter(studentId));

// Get scores for a class/subject/term/session
const scores = await axios.get(
  API_ENDPOINTS.exam.getScores(classId, subjectId, termId, sessionId)
);
```

### Using Authentication Helper

```javascript
import { API_ENDPOINTS, getAuthConfig } from '../config/api';
import axios from 'axios';

// Automatically includes Authorization header from localStorage
const response = await axios.get(
  API_ENDPOINTS.admin.students,
  getAuthConfig()
);
```

### Building URLs with Query Parameters

```javascript
import { buildUrl, API_BASE_URL } from '../config/api';

// Build URL with query parameters
const url = buildUrl(`${API_BASE_URL}/api/admission/students/search`, {
  q: 'John',
  class: 'JSS 1',
  limit: 10
});
// Result: http://localhost:5000/api/admission/students/search?q=John&class=JSS+1&limit=10
```

## Migration Guide

### Before (Hardcoded URLs)

```javascript
// ❌ Old way - hardcoded URL
const response = await axios.get('http://localhost:5000/api/landing/info');

// ❌ Old way - hardcoded with auth
const config = {
  headers: {
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
};
const response = await axios.get('http://localhost:5000/api/admin/students', config);
```

### After (Centralized Configuration)

```javascript
// ✅ New way - using centralized config
import { API_ENDPOINTS } from '../config/api';

const response = await axios.get(API_ENDPOINTS.landing.info);

// ✅ New way - with auth helper
import { API_ENDPOINTS, getAuthConfig } from '../config/api';

const response = await axios.get(API_ENDPOINTS.admin.students, getAuthConfig());
```

## Available Endpoint Categories

### 1. Authentication (`API_ENDPOINTS.auth`)
- `loginStaff` - Staff login
- `loginStudent` - Student login
- `logout` - Logout
- `profile` - Get user profile
- `changePassword` - Change password

### 2. Landing Page (`API_ENDPOINTS.landing`)
- `info` - School information
- `gallery` - Gallery images
- `staff` - Staff profiles
- `statistics` - School statistics
- `contact` - Contact form submission
- `admissionRequest` - Admission request submission
- `jobApplication` - Job application submission

### 3. Admin (`API_ENDPOINTS.admin`)
- Landing page management (gallery, history, statistics, staffProfile)
- Staff management (staff)
- Student management (students)
- Subject management (subjects)
- Class management (classes)
- Session management (sessions)
- Task management (tasks)
- Analytics (analytics)
- Result access control (resultAccess)

### 4. Admission Officer (`API_ENDPOINTS.admission`)
- `students` - Student management
- `requests` - Admission requests
- `letter(studentId)` - Generate admission letter
- `studentsByClass(classId)` - Get students by class
- `graduatedStudents` - Get graduated students
- `searchStudents(query)` - Search students

### 5. Exam Officer (`API_ENDPOINTS.exam`)
- Score management (scores, getScores, studentAverage)
- Rating management (ratings, getRatings)
- Comments management (comments, getComments)
- Attendance management (attendance, getAttendance)
- Student promotion (promote)
- Document generation (caSheet, resultSheet, termlyBroadsheet, yearlyBroadsheet)
- Timetable management (timetable, timetables)
- Scheme of work management (schemeOfWork, schemes)
- Exam timetable management (examTimetable, examTimetables)

### 6. Teacher (`API_ENDPOINTS.teacher`)
- Task management (tasks)
- Score upload (scores)
- Rating upload (ratings)
- Comments upload (comments)
- Attendance upload (attendance)
- Document access (timetables, schemes, examTimetables)

### 7. Student (`API_ENDPOINTS.student`)
- Profile viewing (profile)
- Result viewing (termlyResults, yearlyResults)
- Access status (accessStatus)
- Document viewing (timetable, examTimetable)
- Attendance viewing (attendance)

## Helper Functions

### `getAuthHeader()`
Returns authorization header object with token from localStorage.

```javascript
import { getAuthHeader } from '../config/api';

const headers = getAuthHeader();
// Returns: { Authorization: 'Bearer <token>' }
```

### `getAuthConfig()`
Returns axios config object with authorization header.

```javascript
import { getAuthConfig } from '../config/api';

const config = getAuthConfig();
// Returns: { headers: { Authorization: 'Bearer <token>' } }
```

### `buildUrl(baseUrl, params)`
Builds URL with query parameters.

```javascript
import { buildUrl } from '../config/api';

const url = buildUrl('http://api.example.com/search', {
  q: 'test',
  limit: 10
});
// Returns: 'http://api.example.com/search?q=test&limit=10'
```

## Deployment

### Development
```bash
# Uses .env.development automatically
npm run dev
```

### Production Build
```bash
# Uses .env.production
npm run build
```

### Custom Environment
```bash
# Use a specific environment file
npm run build -- --mode staging
# Requires .env.staging file
```

## Environment File Priority

Vite loads environment files in this order (later files override earlier ones):
1. `.env` - Loaded in all cases
2. `.env.local` - Loaded in all cases, ignored by git
3. `.env.[mode]` - Only loaded in specified mode (e.g., `.env.production`)
4. `.env.[mode].local` - Only loaded in specified mode, ignored by git

## Security Notes

1. **Never commit sensitive data** to `.env` files that are tracked by git
2. Use `.env.local` or `.env.[mode].local` for sensitive local configuration
3. The `.env.example` file should only contain example values, not real credentials
4. Environment variables prefixed with `VITE_` are exposed to the client code
5. Never store secrets or API keys in `VITE_` prefixed variables

## Troubleshooting

### Environment variables not updating
- Restart the development server after changing `.env` files
- Clear browser cache
- Check that variables are prefixed with `VITE_`

### API calls failing in production
- Verify `VITE_API_URL` in `.env.production` is correct
- Check CORS configuration on the backend
- Ensure production API is accessible from the frontend domain

### Import errors
```javascript
// ✅ Correct - relative path from component
import { API_ENDPOINTS } from '../config/api';

// ✅ Also correct - if you set up path alias in vite.config.js
import { API_ENDPOINTS } from '@/config/api';
```

## Next Steps

To complete the migration:
1. Update all components to use the centralized API configuration
2. Remove hardcoded `localhost:5000` URLs
3. Test in both development and production environments
4. Update production `.env.production` with actual API URL before deployment

## Example Component Migration

### Before
```javascript
// ContactPage.jsx
const handleSubmit = async (data) => {
  try {
    await axios.post('http://localhost:5000/api/landing/contact', data);
    setSuccess(true);
  } catch (error) {
    setError(error.message);
  }
};
```

### After
```javascript
// ContactPage.jsx
import { API_ENDPOINTS } from '../config/api';

const handleSubmit = async (data) => {
  try {
    await axios.post(API_ENDPOINTS.landing.contact, data);
    setSuccess(true);
  } catch (error) {
    setError(error.message);
  }
};
```

This centralized approach makes your application more maintainable and easier to deploy across different environments!
