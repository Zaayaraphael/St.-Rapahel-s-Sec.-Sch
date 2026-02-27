import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../server.js';
import LandingPageContent from '../models/LandingPageContent.js';
import GalleryImage from '../models/GalleryImage.js';
import Staff from '../models/Staff.js';
import User from '../models/User.js';
import ContactMessage from '../models/ContactMessage.js';
import AdmissionRequest from '../models/AdmissionRequest.js';
import JobApplication from '../models/JobApplication.js';

let mongoServer;

beforeAll(async () => {
  // Setup in-memory MongoDB
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  // Clean up database after each test
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

describe('Landing Page Endpoints', () => {
  describe('GET /api/landing/info', () => {
    it('should return school information', async () => {
      const response = await request(app)
        .get('/api/landing/info')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('schoolName');
      expect(response.body.data).toHaveProperty('address');
      expect(response.body.data).toHaveProperty('motto');
      expect(response.body.data).toHaveProperty('schoolHistory');
    });

    it('should create landing page content if it does not exist', async () => {
      const response = await request(app)
        .get('/api/landing/info')
        .expect(200);

      const content = await LandingPageContent.findOne();
      expect(content).toBeTruthy();
    });
  });

  describe('GET /api/landing/gallery', () => {
    it('should return empty array when no images exist', async () => {
      const response = await request(app)
        .get('/api/landing/gallery')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(0);
      expect(response.body.data).toEqual([]);
    });

    it('should return gallery images', async () => {
      // Create a test user
      const user = await User.create({
        email: 'admin@test.com',
        password: 'hashedpassword',
        role: 'Admin',
        firstName: 'Test',
        lastName: 'Admin',
      });

      // Create test gallery images
      await GalleryImage.create([
        { imageUrl: '/uploads/image1.jpg', caption: 'Image 1', uploadedBy: user._id },
        { imageUrl: '/uploads/image2.jpg', caption: 'Image 2', uploadedBy: user._id },
      ]);

      const response = await request(app)
        .get('/api/landing/gallery')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.data).toHaveLength(2);
    });
  });

  describe('GET /api/landing/staff', () => {
    it('should return empty array when no staff to display', async () => {
      const response = await request(app)
        .get('/api/landing/staff')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(0);
      expect(response.body.data).toEqual([]);
    });

    it('should return only staff marked for display', async () => {
      // Create test users
      const user1 = await User.create({
        email: 'teacher1@test.com',
        password: 'hashedpassword',
        role: 'Teacher',
        firstName: 'John',
        lastName: 'Doe',
        photo: '/uploads/john.jpg',
      });

      const user2 = await User.create({
        email: 'teacher2@test.com',
        password: 'hashedpassword',
        role: 'Teacher',
        firstName: 'Jane',
        lastName: 'Smith',
        photo: '/uploads/jane.jpg',
      });

      // Create staff records
      await Staff.create({
        userId: user1._id,
        nationality: 'Nigerian',
        state: 'Benue',
        localGovernment: 'Ushongo',
        dateOfBirth: new Date('1985-01-01'),
        department: 'Science',
        phoneNumber: '08012345678',
        address: 'Test Address',
        emergencyContact: '08087654321',
        qualification: 'B.Sc. Physics',
        subjectsTaught: 'Physics, Mathematics',
        displayOnLanding: true,
      });

      await Staff.create({
        userId: user2._id,
        nationality: 'Nigerian',
        state: 'Benue',
        localGovernment: 'Ushongo',
        dateOfBirth: new Date('1987-01-01'),
        department: 'Art',
        phoneNumber: '08012345679',
        address: 'Test Address 2',
        emergencyContact: '08087654322',
        qualification: 'B.A. English',
        subjectsTaught: 'English Language',
        displayOnLanding: false,
      });

      const response = await request(app)
        .get('/api/landing/staff')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(1);
      expect(response.body.data[0].name).toBe('John Doe');
      expect(response.body.data[0].qualification).toBe('B.Sc. Physics');
    });
  });

  describe('GET /api/landing/statistics', () => {
    it('should return statistics with default values', async () => {
      const response = await request(app)
        .get('/api/landing/statistics')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('graduatedStudents');
      expect(response.body.data).toHaveProperty('totalStudents');
      expect(response.body.data).toHaveProperty('totalStaff');
    });

    it('should return correct statistics from database', async () => {
      await LandingPageContent.create({
        graduatedStudentsCount: 500,
        totalStudentsCount: 300,
        totalStaffCount: 50,
      });

      const response = await request(app)
        .get('/api/landing/statistics')
        .expect(200);

      expect(response.body.data.graduatedStudents).toBe(500);
      expect(response.body.data.totalStudents).toBe(300);
      expect(response.body.data.totalStaff).toBe(50);
    });
  });

  describe('POST /api/landing/contact', () => {
    it('should submit contact form successfully', async () => {
      const contactData = {
        senderName: 'John Doe',
        senderEmail: 'john@example.com',
        senderPhone: '08012345678',
        message: 'This is a test message for the school.',
      };

      const response = await request(app)
        .post('/api/landing/contact')
        .send(contactData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('sent successfully');
      expect(response.body.data.senderName).toBe(contactData.senderName);

      // Verify message was saved
      const savedMessage = await ContactMessage.findOne({ senderEmail: contactData.senderEmail });
      expect(savedMessage).toBeTruthy();
      expect(savedMessage.status).toBe('Unread');
    });

    it('should reject contact form with invalid email', async () => {
      const contactData = {
        senderName: 'John Doe',
        senderEmail: 'invalid-email',
        message: 'This is a test message.',
      };

      const response = await request(app)
        .post('/api/landing/contact')
        .send(contactData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject contact form with missing required fields', async () => {
      const contactData = {
        senderName: 'John Doe',
      };

      const response = await request(app)
        .post('/api/landing/contact')
        .send(contactData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/landing/admission-request', () => {
    it('should submit admission request successfully', async () => {
      const admissionData = {
        studentName: 'Jane Doe',
        dateOfBirth: '2010-05-15',
        parentName: 'John Doe',
        parentPhone: '08012345678',
        parentEmail: 'parent@example.com',
        classApplyingFor: 'JSS 1',
        previousSchool: 'Primary School ABC',
      };

      const response = await request(app)
        .post('/api/landing/admission-request')
        .send(admissionData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('submitted successfully');
      expect(response.body.data).toHaveProperty('referenceNumber');
      expect(response.body.data.referenceNumber).toMatch(/^ADM\/\d{4}\/\d{4}$/);

      // Verify request was saved
      const savedRequest = await AdmissionRequest.findOne({ parentEmail: admissionData.parentEmail });
      expect(savedRequest).toBeTruthy();
      expect(savedRequest.status).toBe('Pending');
    });

    it('should reject admission request with invalid date', async () => {
      const admissionData = {
        studentName: 'Jane Doe',
        dateOfBirth: 'invalid-date',
        parentName: 'John Doe',
        parentPhone: '08012345678',
        parentEmail: 'parent@example.com',
        classApplyingFor: 'JSS 1',
      };

      const response = await request(app)
        .post('/api/landing/admission-request')
        .send(admissionData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/landing/job-application', () => {
    it('should reject job application without CV file', async () => {
      const jobData = {
        applicantName: 'John Teacher',
        email: 'teacher@example.com',
        phoneNumber: '08012345678',
        qualification: 'B.Sc. Mathematics',
        positionApplyingFor: 'Mathematics Teacher',
        yearsOfExperience: '5',
      };

      const response = await request(app)
        .post('/api/landing/job-application')
        .send(jobData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject job application with invalid years of experience', async () => {
      const response = await request(app)
        .post('/api/landing/job-application')
        .field('applicantName', 'John Teacher')
        .field('email', 'teacher@example.com')
        .field('phoneNumber', '08012345678')
        .field('qualification', 'B.Sc. Mathematics')
        .field('positionApplyingFor', 'Mathematics Teacher')
        .field('yearsOfExperience', 'invalid')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});
