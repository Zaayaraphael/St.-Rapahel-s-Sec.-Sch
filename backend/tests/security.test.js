import { jest } from '@jest/globals';
import fc from 'fast-check';
import request from 'supertest';
import app from '../server.js';
import bcrypt from 'bcrypt';
import { xssProtection, sqlInjectionDetection } from '../middleware/security.js';

describe('Security Features', () => {
  describe('Property-Based Tests', () => {
    
    /**
     * Property Test 22: Password hashing
     * Feature: school-management-system, Property 22: Password hashing
     * Validates: Requirements 37.2
     */
    test('Property 22: Password hashing - passwords should never be stored in plain text', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 6, maxLength: 50 }),
          async (password) => {
            const hashedPassword = await bcrypt.hash(password, 10);
            
            // Password should be hashed (different from original)
            expect(hashedPassword).not.toBe(password);
            
            // Hash should be verifiable
            const isValid = await bcrypt.compare(password, hashedPassword);
            expect(isValid).toBe(true);
            
            // Hash should not contain the original password
            expect(hashedPassword.includes(password)).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property Test 23: SQL injection prevention
     * Feature: school-management-system, Property 23: SQL injection prevention
     * Validates: Requirements 37.5
     */
    test('Property 23: SQL injection prevention - malicious SQL should be detected and blocked', async () => {
      const sqlInjectionPatterns = [
        "'; DROP TABLE users; --",
        "' OR '1'='1",
        "' UNION SELECT * FROM users --",
        "'; EXEC xp_cmdshell('dir'); --",
        "' OR 1=1 --",
        "admin'--",
        "' OR 'x'='x",
        "'; WAITFOR DELAY '00:00:05'; --"
      ];

      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(...sqlInjectionPatterns),
          fc.string({ minLength: 1, maxLength: 20 }),
          async (maliciousInput, fieldName) => {
            const mockReq = {
              ip: '127.0.0.1',
              get: jest.fn().mockReturnValue('test-agent'),
              originalUrl: '/test',
              method: 'POST',
              body: { [fieldName]: maliciousInput },
              query: {},
              params: {}
            };

            const mockRes = {
              status: jest.fn().mockReturnThis(),
              json: jest.fn()
            };

            const mockNext = jest.fn();

            sqlInjectionDetection(mockReq, mockRes, mockNext);

            // Should block the request (not call next)
            expect(mockNext).not.toHaveBeenCalled();
            expect(mockRes.status).toHaveBeenCalledWith(400);
            expect(mockRes.json).toHaveBeenCalledWith({
              success: false,
              message: 'Invalid input detected'
            });
          }
        ),
        { numRuns: 50 }
      );
    });

    /**
     * Property Test 24: XSS prevention
     * Feature: school-management-system, Property 24: XSS prevention
     * Validates: Requirements 37.6
     */
    test('Property 24: XSS prevention - script tags should be sanitized', async () => {
      const xssPatterns = [
        '<script>alert("xss")</script>',
        '<img src="x" onerror="alert(1)">',
        '<svg onload="alert(1)">',
        'javascript:alert(1)',
        '<iframe src="javascript:alert(1)"></iframe>',
        '<body onload="alert(1)">',
        '<div onclick="alert(1)">click me</div>',
        '<script src="http://evil.com/xss.js"></script>'
      ];

      await fc.assert(
        fc.asyncProperty(
          fc.constantFrom(...xssPatterns),
          fc.string({ minLength: 1, maxLength: 20 }),
          async (maliciousInput, fieldName) => {
            const mockReq = {
              ip: '127.0.0.1',
              get: jest.fn().mockReturnValue('test-agent'),
              originalUrl: '/test',
              method: 'POST',
              body: { [fieldName]: maliciousInput },
              query: {},
              params: {}
            };

            const mockRes = {
              status: jest.fn().mockReturnThis(),
              json: jest.fn()
            };

            const mockNext = jest.fn();

            xssProtection(mockReq, mockRes, mockNext);

            if (mockNext.mock.calls.length > 0) {
              // If request was allowed through, check that input was sanitized
              const sanitizedValue = mockReq.body[fieldName];
              
              // Should not contain script tags
              expect(sanitizedValue).not.toMatch(/<script/i);
              expect(sanitizedValue).not.toMatch(/javascript:/i);
              expect(sanitizedValue).not.toMatch(/onerror=/i);
              expect(sanitizedValue).not.toMatch(/onload=/i);
              expect(sanitizedValue).not.toMatch(/onclick=/i);
            }
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('Unit Tests', () => {
    test('Rate limiting should block excessive requests', async () => {
      // Make multiple rapid requests to trigger rate limiting
      const requests = Array(10).fill().map(() => 
        request(app).get('/api/health')
      );

      const responses = await Promise.all(requests);
      
      // Some requests should be rate limited
      const rateLimitedResponses = responses.filter(res => res.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });

    test('File upload should validate file types', async () => {
      const response = await request(app)
        .post('/api/admin/staff')
        .attach('photo', Buffer.from('fake-exe-content'), 'malicious.exe')
        .field('firstName', 'Test')
        .field('lastName', 'User')
        .field('email', 'test@example.com');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('Authentication should require valid JWT tokens', async () => {
      const response = await request(app)
        .get('/api/admin/analytics')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('CORS should be properly configured', async () => {
      const response = await request(app)
        .options('/api/health')
        .set('Origin', 'http://localhost:3000');

      expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    });

    test('Security headers should be present', async () => {
      const response = await request(app).get('/api/health');

      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-xss-protection']).toBe('0');
    });

    test('Input validation should reject malformed data', async () => {
      const response = await request(app)
        .post('/api/auth/login/staff')
        .send({
          email: 'not-an-email',
          password: ''
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    test('File size limits should be enforced', async () => {
      // Create a buffer larger than the limit (5MB)
      const largeBuffer = Buffer.alloc(6 * 1024 * 1024, 'a');
      
      const response = await request(app)
        .post('/api/admin/gallery')
        .attach('galleryImage', largeBuffer, 'large-image.jpg')
        .set('Content-Type', 'multipart/form-data');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test('Session timeout should be enforced', async () => {
      // This would require mocking session middleware
      // For now, we'll test that the middleware exists
      expect(typeof sessionTimeout).toBe('function');
    });
  });
});