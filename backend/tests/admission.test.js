import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../server.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Class from '../models/Class.js';
import AdmissionRequest from '../models/AdmissionRequest.js';
import { generateToken } from '../utils/auth.js';

let mongoServer;
let admissionOfficerToken;
let adminToken;
let classId;

beforeAll(async () => {
  // Setup in-memory MongoDB
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);

  // Create test class
  const testClass = await Class.create({ name: 'JSS 1' });
  classId = testClass._id;

  // Create SS 3 class for graduated students test
  await Class.create({ name: 'SS 3' });

  // Create admission officer user
  const admissionOfficer = await User.create({
    email: 'admission@test.com',
    password: 'hashedpassword',
    role: 'Admission_Officer',
    firstName: 'Admission',
    lastName: 'Officer',
  });
  admissionOfficerToken = generateToken(admissionOfficer._id);

  // Create admin user
  const admin = await User.create({
    email: 'admin@test.com',
    password: 'hashedpassword',
    role: 'Admin',
    firstName: 'Admin',
    lastName: 'User',
  });
  adminToken = generateToken(admin._id);
}, 60000); // Increase timeout to 60 seconds

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  // Clean up students and admission requests after each test
  await Student.deleteMany({});
  await AdmissionRequest.deleteMany({});
});

describe('Admission Officer Endpoints', () => {
  describe('POST /api/admission/students', () => {
    it('should admit a new student with valid data', async () => {
      const studentData = {
        firstName: 'John',
        middleName: 'Paul',
        lastName: 'Doe',
        password: 'password123',
        dateOfBirth: '2010-05-15',
        countryOfOrigin: 'Nigeria',
        stateOfOrigin: 'Benue',
        currentClassId: classId.toString(),
        parentAddress: '123 Main Street',
        parentPhoneNumber: '+2348012345678',
        admissionSession: '2025/2026',
        admissionTerm: 'First Term',
      };

      const response = await request(app)
        .post('/api/admission/students')
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .send(studentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('admitted successfully');
      expect(response.body.data.student.studentId).toMatch(/^AAA\/\d{4}\/\d{3}$/);
      expect(response.body.data.credentials.password).toBe('password123');
    });

    it('should reject admission without authentication', async () => {
      const studentData = {
        firstName: 'John',
        middleName: 'Paul',
        lastName: 'Doe',
        password: 'password123',
      };

      const response = await request(app)
        .post('/api/admission/students')
        .send(studentData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should reject admission with missing required fields', async () => {
      const studentData = {
        firstName: 'John',
        lastName: 'Doe',
      };

      const response = await request(app)
        .post('/api/admission/students')
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .send(studentData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('required fields');
    });
  });

  describe('GET /api/admission/students', () => {
    it('should return all students', async () => {
      // Create test students
      const user1 = await User.create({
        firstName: 'John',
        middleName: 'Paul',
        lastName: 'Doe',
        password: 'hashedpassword',
        role: 'Student',
      });

      await Student.create({
        userId: user1._id,
        studentId: 'AAA/2025/001',
        dateOfBirth: new Date('2010-05-15'),
        countryOfOrigin: 'Nigeria',
        stateOfOrigin: 'Benue',
        currentClassId: classId,
        parentAddress: '123 Main Street',
        parentPhoneNumber: '+2348012345678',
        admissionSession: '2025/2026',
        admissionTerm: 'First Term',
      });

      const response = await request(app)
        .get('/api/admission/students')
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(1);
      expect(response.body.data[0].studentId).toBe('AAA/2025/001');
    });

    it('should allow admin to access students', async () => {
      const response = await request(app)
        .get('/api/admission/students')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /api/admission/students/search', () => {
    beforeEach(async () => {
      // Create test students
      const user1 = await User.create({
        firstName: 'John',
        middleName: 'Paul',
        lastName: 'Doe',
        password: 'hashedpassword',
        role: 'Student',
      });

      await Student.create({
        userId: user1._id,
        studentId: 'AAA/2025/001',
        dateOfBirth: new Date('2010-05-15'),
        countryOfOrigin: 'Nigeria',
        stateOfOrigin: 'Benue',
        currentClassId: classId,
        parentAddress: '123 Main Street',
        parentPhoneNumber: '+2348012345678',
        admissionSession: '2025/2026',
        admissionTerm: 'First Term',
      });
    });

    it('should search students by name', async () => {
      const response = await request(app)
        .get('/api/admission/students/search?q=John')
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBeGreaterThan(0);
    });

    it('should search students by student ID', async () => {
      const response = await request(app)
        .get('/api/admission/students/search?q=AAA/2025')
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBeGreaterThan(0);
    });

    it('should reject search without query parameter', async () => {
      const response = await request(app)
        .get('/api/admission/students/search')
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/admission/students/class/:classId', () => {
    it('should return students in a specific class', async () => {
      // Create test student
      const user1 = await User.create({
        firstName: 'John',
        middleName: 'Paul',
        lastName: 'Doe',
        password: 'hashedpassword',
        role: 'Student',
      });

      await Student.create({
        userId: user1._id,
        studentId: 'AAA/2025/001',
        dateOfBirth: new Date('2010-05-15'),
        countryOfOrigin: 'Nigeria',
        stateOfOrigin: 'Benue',
        currentClassId: classId,
        parentAddress: '123 Main Street',
        parentPhoneNumber: '+2348012345678',
        admissionSession: '2025/2026',
        admissionTerm: 'First Term',
      });

      const response = await request(app)
        .get(`/api/admission/students/class/${classId}`)
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(1);
      expect(response.body.class.name).toBe('JSS 1');
    });

    it('should return 404 for non-existent class', async () => {
      const fakeClassId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/admission/students/class/${fakeClassId}`)
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/admission/students/graduated', () => {
    it('should return students in SS 3', async () => {
      const ss3Class = await Class.findOne({ name: 'SS 3' });
      
      // Create test student in SS 3
      const user1 = await User.create({
        firstName: 'Jane',
        middleName: 'Mary',
        lastName: 'Smith',
        password: 'hashedpassword',
        role: 'Student',
      });

      await Student.create({
        userId: user1._id,
        studentId: 'AAA/2022/015',
        dateOfBirth: new Date('2007-03-20'),
        countryOfOrigin: 'Nigeria',
        stateOfOrigin: 'Benue',
        currentClassId: ss3Class._id,
        parentAddress: '456 School Road',
        parentPhoneNumber: '+2348012345679',
        admissionSession: '2022/2023',
        admissionTerm: 'First Term',
      });

      const response = await request(app)
        .get('/api/admission/students/graduated')
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(1);
      expect(response.body.data[0].currentClassId.name).toBe('SS 3');
    });
  });

  describe('PUT /api/admission/students/:id', () => {
    it('should update student information', async () => {
      // Create test student
      const user1 = await User.create({
        firstName: 'John',
        middleName: 'Paul',
        lastName: 'Doe',
        password: 'hashedpassword',
        role: 'Student',
      });

      const student = await Student.create({
        userId: user1._id,
        studentId: 'AAA/2025/001',
        dateOfBirth: new Date('2010-05-15'),
        countryOfOrigin: 'Nigeria',
        stateOfOrigin: 'Benue',
        currentClassId: classId,
        parentAddress: '123 Main Street',
        parentPhoneNumber: '+2348012345678',
        admissionSession: '2025/2026',
        admissionTerm: 'First Term',
      });

      const updateData = {
        parentAddress: '456 New Street',
        parentPhoneNumber: '+2348087654321',
      };

      const response = await request(app)
        .put(`/api/admission/students/${student._id}`)
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.parentAddress).toBe('456 New Street');
    });
  });

  describe('DELETE /api/admission/students/:id', () => {
    it('should delete a student', async () => {
      // Create test student
      const user1 = await User.create({
        firstName: 'John',
        middleName: 'Paul',
        lastName: 'Doe',
        password: 'hashedpassword',
        role: 'Student',
      });

      const student = await Student.create({
        userId: user1._id,
        studentId: 'AAA/2025/001',
        dateOfBirth: new Date('2010-05-15'),
        countryOfOrigin: 'Nigeria',
        stateOfOrigin: 'Benue',
        currentClassId: classId,
        parentAddress: '123 Main Street',
        parentPhoneNumber: '+2348012345678',
        admissionSession: '2025/2026',
        admissionTerm: 'First Term',
      });

      const response = await request(app)
        .delete(`/api/admission/students/${student._id}`)
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted successfully');

      // Verify student was deleted
      const deletedStudent = await Student.findById(student._id);
      expect(deletedStudent).toBeNull();
    });
  });

  describe('GET /api/admission/letter/:studentId', () => {
    it('should generate admission letter PDF', async () => {
      // Create test student
      const user1 = await User.create({
        firstName: 'John',
        middleName: 'Paul',
        lastName: 'Doe',
        password: 'hashedpassword',
        role: 'Student',
      });

      const student = await Student.create({
        userId: user1._id,
        studentId: 'AAA/2025/001',
        dateOfBirth: new Date('2010-05-15'),
        countryOfOrigin: 'Nigeria',
        stateOfOrigin: 'Benue',
        currentClassId: classId,
        parentAddress: '123 Main Street',
        parentPhoneNumber: '+2348012345678',
        admissionSession: '2025/2026',
        admissionTerm: 'First Term',
      });

      const response = await request(app)
        .get(`/api/admission/letter/${student._id}`)
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(200);

      // Check that response is a PDF
      expect(response.headers['content-type']).toBe('application/pdf');
      expect(response.headers['content-disposition']).toContain('attachment');
      expect(response.headers['content-disposition']).toContain('Admission_Letter_AAA-2025-001.pdf');
      
      // Check that we received binary data (PDF content)
      expect(response.body).toBeInstanceOf(Buffer);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should return 404 for non-existent student', async () => {
      const fakeStudentId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/admission/letter/${fakeStudentId}`)
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Student not found');
    });
  });

  describe('GET /api/admission/requests', () => {
    it('should return all admission requests', async () => {
      // Create test admission request
      await AdmissionRequest.create({
        studentName: 'Michael Johnson',
        dateOfBirth: new Date('2011-03-20'),
        parentName: 'Robert Johnson',
        parentPhone: '+2348012345678',
        parentEmail: 'robert@example.com',
        classApplyingFor: 'JSS 1',
        previousSchool: 'Primary School ABC',
      });

      const response = await request(app)
        .get('/api/admission/requests')
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(1);
      expect(response.body.data[0].studentName).toBe('Michael Johnson');
    });
  });

  describe('PUT /api/admission/requests/:id', () => {
    it('should update admission request status', async () => {
      // Create test admission request
      const request1 = await AdmissionRequest.create({
        studentName: 'Michael Johnson',
        dateOfBirth: new Date('2011-03-20'),
        parentName: 'Robert Johnson',
        parentPhone: '+2348012345678',
        parentEmail: 'robert@example.com',
        classApplyingFor: 'JSS 1',
        previousSchool: 'Primary School ABC',
      });

      const response = await request(app)
        .put(`/api/admission/requests/${request1._id}`)
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .send({ status: 'Approved' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('Approved');
    });

    it('should reject invalid status', async () => {
      const request1 = await AdmissionRequest.create({
        studentName: 'Michael Johnson',
        dateOfBirth: new Date('2011-03-20'),
        parentName: 'Robert Johnson',
        parentPhone: '+2348012345678',
        parentEmail: 'robert@example.com',
        classApplyingFor: 'JSS 1',
      });

      const response = await request(app)
        .put(`/api/admission/requests/${request1._id}`)
        .set('Authorization', `Bearer ${admissionOfficerToken}`)
        .send({ status: 'InvalidStatus' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});
