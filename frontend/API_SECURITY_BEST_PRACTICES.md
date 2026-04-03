# API Security Best Practices

## Summary: Which Approach is Best?

**✅ WINNER: Centralized API Configuration with Security Enhancements**

The centralized approach is **significantly better** than hardcoded URLs, but it must be implemented securely.

## Security Comparison

### ❌ Hardcoded URLs
```javascript
// Insecure and unmaintainable
await axios.post('http://localhost:5000/api/auth/login', data);
```

**Problems:**
- No environment separation
- Hard to maintain
- No security controls
- Exposes internal structure

### ✅ Basic Centralized Config
```javascript
// Better, but still basic
import { API_ENDPOINTS } from './config/api';
await axios.post(API_ENDPOINTS.auth.login, data);
```

**Improvements:**
- Environment-based URLs
- Single source of truth
- Easier maintenance

### ✅✅ BEST: Secure Centralized Config with Axios Instance
```javascript
// Most secure and maintainable
import { API } from './config/api-secure';
await API.auth.loginStaff(data);
```

**Why This is Best:**
- ✅ Centralized configuration
- ✅ Automatic auth token injection
- ✅ Global error handling
- ✅ Request/response interceptors
- ✅ HTTPS enforcement in production
- ✅ Timeout protection
- ✅ Type safety ready
- ✅ Easy to mock for testing

## Critical Security Rules

### 1. ⚠️ NEVER Store Secrets in Frontend Environment Variables

```bash
# ❌ WRONG - These are exposed to the browser!
VITE_API_KEY=secret123
VITE_DATABASE_PASSWORD=pass123
VITE_PRIVATE_KEY=xyz789

# ✅ CORRECT - Only non-sensitive config
VITE_API_URL=https://api.example.com
VITE_APP_NAME=My App
VITE_ENVIRONMENT=production
```

**Why?** All frontend environment variables are bundled into your JavaScript and visible in the browser's DevTools.

### 2. ✅ Use HTTPS in Production

```javascript
// Enforce HTTPS in production
if (import.meta.env.PROD && !API_BASE_URL.startsWith('https://')) {
  throw new Error('Production must use HTTPS');
}
```

### 3. ✅ Implement Token Management Securely

**Option A: localStorage (Current approach - Good)**
```javascript
// Store token
localStorage.setItem('token', token);

// Retrieve token
const token = localStorage.getItem('token');

// Clear on logout
localStorage.removeItem('token');
```

**Pros:**
- Simple to implement
- Works across tabs
- Persists after browser close

**Cons:**
- Vulnerable to XSS attacks
- Accessible by any JavaScript

**Option B: httpOnly Cookies (Better - Requires backend changes)**
```javascript
// Backend sets cookie
res.cookie('token', token, {
  httpOnly: true,  // Not accessible by JavaScript
  secure: true,    // Only sent over HTTPS
  sameSite: 'strict', // CSRF protection
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
});
```

**Pros:**
- Protected from XSS
- Automatic CSRF protection
- More secure

**Cons:**
- Requires backend changes
- More complex CORS setup

### 4. ✅ Implement Request Timeouts

```javascript
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds - prevents hanging requests
});
```

### 5. ✅ Validate and Sanitize Input

```javascript
// Always validate before sending to API
const sanitizeInput = (input) => {
  return input.trim().replace(/[<>]/g, '');
};

const data = {
  name: sanitizeInput(formData.name),
  email: sanitizeInput(formData.email),
};
```

### 6. ✅ Handle Errors Securely

```javascript
// ❌ DON'T expose sensitive error details to users
catch (error) {
  alert(error.response.data.stack); // Exposes server internals!
}

// ✅ DO show generic messages
catch (error) {
  const message = error.response?.data?.message || 'An error occurred';
  setError(message);
  
  // Log details for debugging (dev only)
  if (import.meta.env.DEV) {
    console.error('Error details:', error);
  }
}
```

### 7. ✅ Implement Rate Limiting Awareness

```javascript
// Handle rate limit responses
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 429) {
      const retryAfter = error.response.headers['retry-after'];
      alert(`Too many requests. Please try again in ${retryAfter} seconds.`);
    }
    return Promise.reject(error);
  }
);
```

### 8. ✅ Use Content Security Policy (CSP)

Add to your `index.html`:
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               connect-src 'self' https://your-api.com; 
               script-src 'self'; 
               style-src 'self' 'unsafe-inline';">
```

### 9. ✅ Implement CORS Properly

**Backend (Express.js):**
```javascript
app.use(cors({
  origin: process.env.CLIENT_URL, // Specific origin, not '*'
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 10. ✅ Protect Against XSS

```javascript
// Use a library like DOMPurify for user-generated content
import DOMPurify from 'dompurify';

const cleanHTML = DOMPurify.sanitize(userInput);
```

## Recommended Architecture

```
frontend/
├── src/
│   ├── config/
│   │   ├── api.js              # Basic endpoints (current)
│   │   └── api-secure.js       # Secure axios instance (recommended)
│   ├── services/
│   │   ├── authService.js      # Authentication logic
│   │   ├── examService.js      # Exam-related API calls
│   │   └── studentService.js   # Student-related API calls
│   └── utils/
│       ├── validation.js       # Input validation
│       └── sanitization.js     # Input sanitization
├── .env.development
├── .env.production
└── .env.example
```

## Usage Example: Secure Implementation

```javascript
// services/examService.js
import { apiClient } from '../config/api-secure';

export const examService = {
  uploadScores: async (scoreData) => {
    try {
      // Validate before sending
      if (!scoreData.scores || scoreData.scores.length === 0) {
        throw new Error('No scores to upload');
      }
      
      const response = await apiClient.post('/api/exam/scores', scoreData);
      return response.data;
    } catch (error) {
      // Handle error appropriately
      throw new Error(
        error.response?.data?.message || 'Failed to upload scores'
      );
    }
  },
  
  getScores: async (classId, subjectId, termId, sessionId) => {
    try {
      const response = await apiClient.get(
        `/api/exam/scores/${classId}/${subjectId}/${termId}/${sessionId}`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || 'Failed to fetch scores'
      );
    }
  }
};

// Component usage
import { examService } from '../services/examService';

const ScoreUpload = () => {
  const handleUpload = async (data) => {
    try {
      const result = await examService.uploadScores(data);
      setSuccess('Scores uploaded successfully');
    } catch (error) {
      setError(error.message);
    }
  };
};
```

## Environment-Specific Security

### Development
```env
VITE_API_URL=http://localhost:5000
VITE_ENABLE_DEBUG=true
```

### Production
```env
VITE_API_URL=https://api.yourschool.com
VITE_ENABLE_DEBUG=false
```

## Security Checklist

Before deploying to production:

- [ ] All API calls use centralized configuration
- [ ] HTTPS enforced in production
- [ ] No secrets in environment variables
- [ ] Request timeouts implemented
- [ ] Error messages don't expose sensitive data
- [ ] Input validation on all forms
- [ ] XSS protection implemented
- [ ] CORS properly configured
- [ ] CSP headers set
- [ ] Authentication tokens handled securely
- [ ] Rate limiting awareness implemented
- [ ] Logging doesn't expose sensitive data

## Conclusion

**Best Practice: Use `api-secure.js` approach**

1. ✅ Centralized configuration
2. ✅ Axios instance with interceptors
3. ✅ Automatic auth token injection
4. ✅ Global error handling
5. ✅ Environment-based URLs
6. ✅ Security validations
7. ✅ Easy to test and maintain

This gives you the best of both worlds: maintainability AND security.

## Migration Path

1. **Phase 1:** Use basic centralized config (`api.js`) - ✅ Done
2. **Phase 2:** Migrate to secure axios instance (`api-secure.js`) - Recommended
3. **Phase 3:** Add service layer for business logic
4. **Phase 4:** Implement httpOnly cookies (requires backend changes)

Start with Phase 1 (current implementation) and gradually move to Phase 2 for better security.
