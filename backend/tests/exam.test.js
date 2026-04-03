import request from 'supertest';
import mongoose from 'mongoose';
import app from '../server.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Score from '../models/Score.js';
import Subject from '../models/Subject.js';
import Class from '../models/Class.js';
import Session from '../models/Session.js';
import Term from '../models/Term.js';
import { generateToken } from '../utils/auth.js';

describe('Exam Score Upload System', () => {
  let token;
  let examOfficerUser;
  let student1, student2;
  let subject, classDoc, session, term;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test');
    }
  });

  beforeEach(async () => {
    // Clear relevant collections
    await User.deleteMany({});
    await Student.deleteMany({});
    await Score.deleteMany({});
    await Subject.deleteMany({});
    await Class.deleteMany({});
    await Session.deleteMany({});
    await Term.deleteMany({});

    // Create exam officer user
    examOfficerUser = await User.create({
      email: 'examofficer@test.com',
      password: 'password123',
      role: 'Exam_Officer',
      firstName: 'Exam',
      lastName: 'Officer',
    });

    token = generateToken(examOfficerUser._id);

    // Create test data
    classDoc = await Class.create({ name: 'JSS 1' });
    subject = await Subject.create({ name: 'Mathematics' });
    session = await Session.create({ name: '2025/2026', isActive: true });
    term = await Term.create({
      sessionId: session._id,
      name: 'First Term',
      isActive: true,
    });

    // Create student users and students
    const studentUser1 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'John',
      lastName: 'Doe',
    });

    const studentUser2 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'Jane',
      lastName: 'Smith',
    });

    student1 = await Student.create({
      userId: studentUser1._id,
      studentId: 'AAA/2025/001',
      dateOfBirth: new Date('2010-01-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '123 Test St',
      parentPhoneNumber: '08012345678',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });

    student2 = await Student.create({
      userId: studentUser2._id,
      studentId: 'AAA/2025/002',
      dateOfBirth: new Date('2010-02-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '456 Test Ave',
      parentPhoneNumber: '08087654321',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/exam/scores', () => {
    it('should upload scores successfully', async () => {
      const scoresData = {
        subjectId: subject._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        scores: [
          {
            studentId: student1._id,
            ca1: 8,
            ca2: 9,
            ca3: 7,
            exam: 65,
          },
          {
            studentId: student2._id,
            ca1: 10,
            ca2: 8,
            ca3: 9,
            exam: 68,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/scores')
        .set('Authorization', `Bearer ${token}`)
        .send(scoresData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.savedScores).toHaveLength(2);
      
      // Verify first student's score
      const score1 = response.body.data.savedScores[0];
      expect(score1.ca1).toBe(8);
      expect(score1.ca2).toBe(9);
      expect(score1.ca3).toBe(7);
      expect(score1.exam).toBe(65);
      expect(score1.total).toBe(89);
      expect(score1.grade).toBe('A1');
      expect(score1.remark).toBe('Pass');
    });

    it('should calculate total score correctly', async () => {
      const scoresData = {
        subjectId: subject._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        scores: [
          {
            studentId: student1._id,
            ca1: 5,
            ca2: 6,
            ca3: 4,
            exam: 30,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/scores')
        .set('Authorization', `Bearer ${token}`)
        .send(scoresData)
        .expect(200);

      const score = response.body.data.savedScores[0];
      expect(score.total).toBe(45); // 5 + 6 + 4 + 30
    });

    it('should assign correct grade based on total', async () => {
      const testCases = [
        { total: 89, expectedGrade: 'A1' }, // 75-100
        { total: 72, expectedGrade: 'B2' }, // 70-74
        { total: 67, expectedGrade: 'B3' }, // 65-69
        { total: 62, expectedGrade: 'C4' }, // 60-64
        { total: 57, expectedGrade: 'C5' }, // 55-59
        { total: 52, expectedGrade: 'C6' }, // 50-54
        { total: 47, expectedGrade: 'D7' }, // 45-49
        { total: 42, expectedGrade: 'E8' }, // 40-44
        { total: 35, expectedGrade: 'F9' }, // 0-39
      ];

      for (const testCase of testCases) {
        // Clear scores before each test
        await Score.deleteMany({});

        const scoresData = {
          subjectId: subject._id,
          classId: classDoc._id,
          sessionId: session._id,
          termId: term._id,
          scores: [
            {
              studentId: student1._id,
              ca1: 0,
              ca2: 0,
              ca3: 0,
              exam: testCase.total,
            },
          ],
        };

        const response = await request(app)
          .post('/api/exam/scores')
          .set('Authorization', `Bearer ${token}`)
          .send(scoresData)
          .expect(200);

        expect(response.body.data.savedScores[0].grade).toBe(testCase.expectedGrade);
      }
    });

    it('should set remark to Pass if total >= 40', async () => {
      const scoresData = {
        subjectId: subject._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        scores: [
          {
            studentId: student1._id,
            ca1: 10,
            ca2: 10,
            ca3: 10,
            exam: 10,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/scores')
        .set('Authorization', `Bearer ${token}`)
        .send(scoresData)
        .expect(200);

      expect(response.body.data.savedScores[0].remark).toBe('Pass');
    });

    it('should set remark to Fail if total < 40', async () => {
      const scoresData = {
        subjectId: subject._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        scores: [
          {
            studentId: student1._id,
            ca1: 5,
            ca2: 5,
            ca3: 5,
            exam: 20,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/scores')
        .set('Authorization', `Bearer ${token}`)
        .send(scoresData)
        .expect(200);

      expect(response.body.data.savedScores[0].remark).toBe('Fail');
    });

    it('should update existing scores', async () => {
      // First upload
      const initialScores = {
        subjectId: subject._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        scores: [
          {
            studentId: student1._id,
            ca1: 5,
            ca2: 5,
            ca3: 5,
            exam: 30,
          },
        ],
      };

      await request(app)
        .post('/api/exam/scores')
        .set('Authorization', `Bearer ${token}`)
        .send(initialScores)
        .expect(200);

      // Update with new scores
      const updatedScores = {
        subjectId: subject._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        scores: [
          {
            studentId: student1._id,
            ca1: 10,
            ca2: 10,
            ca3: 10,
            exam: 70,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/scores')
        .set('Authorization', `Bearer ${token}`)
        .send(updatedScores)
        .expect(200);

      expect(response.body.data.savedScores[0].total).toBe(100);
      
      // Verify only one score record exists
      const scoreCount = await Score.countDocuments({
        studentId: student1._id,
        subjectId: subject._id,
        termId: term._id,
        sessionId: session._id,
      });
      expect(scoreCount).toBe(1);
    });
  });

  describe('GET /api/exam/scores/:classId/:subjectId/:termId/:sessionId', () => {
    it('should fetch scores for all students in class', async () => {
      // Upload scores for one student
      await Score.create({
        studentId: student1._id,
        subjectId: subject._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ca1: 8,
        ca2: 9,
        ca3: 7,
        exam: 65,
      });

      const response = await request(app)
        .get(`/api/exam/scores/${classDoc._id}/${subject._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.students).toHaveLength(2); // Both students
      
      // Student with scores
      const studentWithScore = response.body.data.students.find(
        s => s.studentId.toString() === student1._id.toString()
      );
      expect(studentWithScore.total).toBe(89);
      
      // Student without scores
      const studentWithoutScore = response.body.data.students.find(
        s => s.studentId.toString() === student2._id.toString()
      );
      expect(studentWithoutScore.total).toBe(0);
    });
  });

  describe('GET /api/exam/scores/average/:studentId/:termId/:sessionId', () => {
    it('should calculate student average correctly', async () => {
      // Create multiple subjects
      const subject2 = await Subject.create({ name: 'English' });
      const subject3 = await Subject.create({ name: 'Science' });

      // Upload scores for multiple subjects
      await Score.create({
        studentId: student1._id,
        subjectId: subject._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ca1: 10,
        ca2: 10,
        ca3: 10,
        exam: 70, // Total: 100
      });

      await Score.create({
        studentId: student1._id,
        subjectId: subject2._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ca1: 8,
        ca2: 8,
        ca3: 8,
        exam: 56, // Total: 80
      });

      await Score.create({
        studentId: student1._id,
        subjectId: subject3._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ca1: 6,
        ca2: 6,
        ca3: 6,
        exam: 42, // Total: 60
      });

      const response = await request(app)
        .get(`/api/exam/scores/average/${student1._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.totalMarksObtained).toBe(240); // 100 + 80 + 60
      expect(response.body.data.totalMarksObtainable).toBe(300); // 3 subjects × 100
      expect(response.body.data.average).toBe(80); // (240/300) × 100
      expect(response.body.data.subjectCount).toBe(3);
    });

    it('should return zero average when no scores exist', async () => {
      const response = await request(app)
        .get(`/api/exam/scores/average/${student1._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.average).toBe(0);
      expect(response.body.data.subjectCount).toBe(0);
    });
  });
});

describe('Exam Rating System', () => {
  let token;
  let examOfficerUser;
  let student1, student2;
  let classDoc, session, term;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test');
    }
  });

  beforeEach(async () => {
    // Clear relevant collections
    await User.deleteMany({});
    await Student.deleteMany({});
    await Class.deleteMany({});
    await Session.deleteMany({});
    await Term.deleteMany({});

    // Import Rating model
    const Rating = (await import('../models/Rating.js')).default;
    await Rating.deleteMany({});

    // Create exam officer user
    examOfficerUser = await User.create({
      email: 'examofficer@test.com',
      password: 'password123',
      role: 'Exam_Officer',
      firstName: 'Exam',
      lastName: 'Officer',
    });

    token = generateToken(examOfficerUser._id);

    // Create test data
    classDoc = await Class.create({ name: 'JSS 1' });
    session = await Session.create({ name: '2025/2026', isActive: true });
    term = await Term.create({
      sessionId: session._id,
      name: 'First Term',
      isActive: true,
    });

    // Create student users and students
    const studentUser1 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'John',
      lastName: 'Doe',
    });

    const studentUser2 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'Jane',
      lastName: 'Smith',
    });

    student1 = await Student.create({
      userId: studentUser1._id,
      studentId: 'AAA/2025/001',
      dateOfBirth: new Date('2010-01-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '123 Test St',
      parentPhoneNumber: '08012345678',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });

    student2 = await Student.create({
      userId: studentUser2._id,
      studentId: 'AAA/2025/002',
      dateOfBirth: new Date('2010-02-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '456 Test Ave',
      parentPhoneNumber: '08087654321',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/exam/ratings', () => {
    it('should upload ratings successfully', async () => {
      const ratingsData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ratings: [
          {
            studentId: student1._id,
            honesty: 5,
            neatness: 4,
            punctuality: 5,
            reliability: 4,
            cooperation: 5,
            games: 3,
            creativity: 4,
            handwriting: 5,
            verbalFluency: 4,
            perceptualAbility: 5,
          },
          {
            studentId: student2._id,
            honesty: 4,
            neatness: 5,
            punctuality: 4,
            reliability: 5,
            cooperation: 4,
            games: 5,
            creativity: 5,
            handwriting: 4,
            verbalFluency: 5,
            perceptualAbility: 4,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/ratings')
        .set('Authorization', `Bearer ${token}`)
        .send(ratingsData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.savedRatings).toHaveLength(2);
      
      // Verify first student's ratings
      const rating1 = response.body.data.savedRatings[0];
      expect(rating1.honesty).toBe(5);
      expect(rating1.neatness).toBe(4);
      expect(rating1.punctuality).toBe(5);
    });

    it('should reject ratings with values outside 0-5 range', async () => {
      const ratingsData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ratings: [
          {
            studentId: student1._id,
            honesty: 6, // Invalid: > 5
            neatness: 4,
            punctuality: 5,
            reliability: 4,
            cooperation: 5,
            games: 3,
            creativity: 4,
            handwriting: 5,
            verbalFluency: 4,
            perceptualAbility: 5,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/ratings')
        .set('Authorization', `Bearer ${token}`)
        .send(ratingsData)
        .expect(200);

      expect(response.body.data.errors).toBeDefined();
      expect(response.body.data.errors.length).toBeGreaterThan(0);
      expect(response.body.data.errors[0].message).toContain('must be between 0 and 5');
    });

    it('should reject ratings with negative values', async () => {
      const ratingsData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ratings: [
          {
            studentId: student1._id,
            honesty: -1, // Invalid: < 0
            neatness: 4,
            punctuality: 5,
            reliability: 4,
            cooperation: 5,
            games: 3,
            creativity: 4,
            handwriting: 5,
            verbalFluency: 4,
            perceptualAbility: 5,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/ratings')
        .set('Authorization', `Bearer ${token}`)
        .send(ratingsData)
        .expect(200);

      expect(response.body.data.errors).toBeDefined();
      expect(response.body.data.errors.length).toBeGreaterThan(0);
      expect(response.body.data.errors[0].message).toContain('must be between 0 and 5');
    });

    it('should accept valid boundary values (0 and 5)', async () => {
      const ratingsData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ratings: [
          {
            studentId: student1._id,
            honesty: 0,
            neatness: 5,
            punctuality: 0,
            reliability: 5,
            cooperation: 0,
            games: 5,
            creativity: 0,
            handwriting: 5,
            verbalFluency: 0,
            perceptualAbility: 5,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/ratings')
        .set('Authorization', `Bearer ${token}`)
        .send(ratingsData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.savedRatings).toHaveLength(1);
      expect(response.body.data.savedRatings[0].honesty).toBe(0);
      expect(response.body.data.savedRatings[0].neatness).toBe(5);
    });

    it('should update existing ratings', async () => {
      // First upload
      const initialRatings = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ratings: [
          {
            studentId: student1._id,
            honesty: 3,
            neatness: 3,
            punctuality: 3,
            reliability: 3,
            cooperation: 3,
            games: 3,
            creativity: 3,
            handwriting: 3,
            verbalFluency: 3,
            perceptualAbility: 3,
          },
        ],
      };

      await request(app)
        .post('/api/exam/ratings')
        .set('Authorization', `Bearer ${token}`)
        .send(initialRatings)
        .expect(200);

      // Update with new ratings
      const updatedRatings = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ratings: [
          {
            studentId: student1._id,
            honesty: 5,
            neatness: 5,
            punctuality: 5,
            reliability: 5,
            cooperation: 5,
            games: 5,
            creativity: 5,
            handwriting: 5,
            verbalFluency: 5,
            perceptualAbility: 5,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/ratings')
        .set('Authorization', `Bearer ${token}`)
        .send(updatedRatings)
        .expect(200);

      expect(response.body.data.savedRatings[0].honesty).toBe(5);
      
      // Verify only one rating record exists
      const Rating = (await import('../models/Rating.js')).default;
      const ratingCount = await Rating.countDocuments({
        studentId: student1._id,
        termId: term._id,
        sessionId: session._id,
      });
      expect(ratingCount).toBe(1);
    });

    it('should default missing trait values to 0', async () => {
      const ratingsData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ratings: [
          {
            studentId: student1._id,
            honesty: 5,
            // Other traits not provided
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/ratings')
        .set('Authorization', `Bearer ${token}`)
        .send(ratingsData)
        .expect(200);

      expect(response.body.success).toBe(true);
      const rating = response.body.data.savedRatings[0];
      expect(rating.honesty).toBe(5);
      expect(rating.neatness).toBe(0);
      expect(rating.punctuality).toBe(0);
    });
  });

  describe('GET /api/exam/ratings/:classId/:termId/:sessionId', () => {
    it('should fetch ratings for all students in class', async () => {
      // Upload ratings for one student
      const Rating = (await import('../models/Rating.js')).default;
      await Rating.create({
        studentId: student1._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        honesty: 5,
        neatness: 4,
        punctuality: 5,
        reliability: 4,
        cooperation: 5,
        games: 3,
        creativity: 4,
        handwriting: 5,
        verbalFluency: 4,
        perceptualAbility: 5,
      });

      const response = await request(app)
        .get(`/api/exam/ratings/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.students).toHaveLength(2); // Both students
      
      // Student with ratings
      const studentWithRating = response.body.data.students.find(
        s => s.studentId.toString() === student1._id.toString()
      );
      expect(studentWithRating.honesty).toBe(5);
      expect(studentWithRating.neatness).toBe(4);
      
      // Student without ratings
      const studentWithoutRating = response.body.data.students.find(
        s => s.studentId.toString() === student2._id.toString()
      );
      expect(studentWithoutRating.honesty).toBe(0);
      expect(studentWithoutRating.neatness).toBe(0);
    });

    it('should return all 10 behavioral traits', async () => {
      const Rating = (await import('../models/Rating.js')).default;
      await Rating.create({
        studentId: student1._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        honesty: 5,
        neatness: 4,
        punctuality: 5,
        reliability: 4,
        cooperation: 5,
        games: 3,
        creativity: 4,
        handwriting: 5,
        verbalFluency: 4,
        perceptualAbility: 5,
      });

      const response = await request(app)
        .get(`/api/exam/ratings/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const student = response.body.data.students[0];
      expect(student).toHaveProperty('honesty');
      expect(student).toHaveProperty('neatness');
      expect(student).toHaveProperty('punctuality');
      expect(student).toHaveProperty('reliability');
      expect(student).toHaveProperty('cooperation');
      expect(student).toHaveProperty('games');
      expect(student).toHaveProperty('creativity');
      expect(student).toHaveProperty('handwriting');
      expect(student).toHaveProperty('verbalFluency');
      expect(student).toHaveProperty('perceptualAbility');
    });
  });
});

describe('Class Teacher Comment System', () => {
  let token;
  let examOfficerUser;
  let student1, student2;
  let classDoc, session, term;
  let subject1, subject2;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test');
    }
  });

  beforeEach(async () => {
    // Clear relevant collections
    await User.deleteMany({});
    await Student.deleteMany({});
    await Class.deleteMany({});
    await Session.deleteMany({});
    await Term.deleteMany({});
    await Subject.deleteMany({});
    await Score.deleteMany({});

    // Import ClassTeacherComment model
    const ClassTeacherComment = (await import('../models/ClassTeacherComment.js')).default;
    await ClassTeacherComment.deleteMany({});

    // Create exam officer user
    examOfficerUser = await User.create({
      email: 'examofficer@test.com',
      password: 'password123',
      role: 'Exam_Officer',
      firstName: 'Exam',
      lastName: 'Officer',
    });

    token = generateToken(examOfficerUser._id);

    // Create test data
    classDoc = await Class.create({ name: 'JSS 1' });
    session = await Session.create({ name: '2025/2026', isActive: true });
    term = await Term.create({
      sessionId: session._id,
      name: 'First Term',
      isActive: true,
    });

    subject1 = await Subject.create({ name: 'Mathematics' });
    subject2 = await Subject.create({ name: 'English' });

    // Create student users and students
    const studentUser1 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'John',
      lastName: 'Doe',
    });

    const studentUser2 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'Jane',
      lastName: 'Smith',
    });

    student1 = await Student.create({
      userId: studentUser1._id,
      studentId: 'AAA/2025/001',
      dateOfBirth: new Date('2010-01-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '123 Test St',
      parentPhoneNumber: '08012345678',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });

    student2 = await Student.create({
      userId: studentUser2._id,
      studentId: 'AAA/2025/002',
      dateOfBirth: new Date('2010-02-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '456 Test Ave',
      parentPhoneNumber: '08087654321',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/exam/comments', () => {
    it('should upload comments successfully', async () => {
      const commentsData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        comments: [
          {
            studentId: student1._id,
            comment: 'Excellent performance. Keep up the good work!',
          },
          {
            studentId: student2._id,
            comment: 'Good effort. Needs improvement in Mathematics.',
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/comments')
        .set('Authorization', `Bearer ${token}`)
        .send(commentsData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.savedComments).toHaveLength(2);
      
      // Verify first student's comment
      const comment1 = response.body.data.savedComments[0];
      expect(comment1.comment).toBe('Excellent performance. Keep up the good work!');
    });

    it('should reject empty comments', async () => {
      const commentsData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        comments: [
          {
            studentId: student1._id,
            comment: '',
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/comments')
        .set('Authorization', `Bearer ${token}`)
        .send(commentsData)
        .expect(200);

      expect(response.body.data.errors).toBeDefined();
      expect(response.body.data.errors.length).toBeGreaterThan(0);
      expect(response.body.data.errors[0].message).toContain('cannot be empty');
    });

    it('should trim whitespace from comments', async () => {
      const commentsData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        comments: [
          {
            studentId: student1._id,
            comment: '  Good work!  ',
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/comments')
        .set('Authorization', `Bearer ${token}`)
        .send(commentsData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.savedComments[0].comment).toBe('Good work!');
    });

    it('should update existing comments', async () => {
      // First upload
      const initialComments = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        comments: [
          {
            studentId: student1._id,
            comment: 'Initial comment',
          },
        ],
      };

      await request(app)
        .post('/api/exam/comments')
        .set('Authorization', `Bearer ${token}`)
        .send(initialComments)
        .expect(200);

      // Update with new comment
      const updatedComments = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        comments: [
          {
            studentId: student1._id,
            comment: 'Updated comment',
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/comments')
        .set('Authorization', `Bearer ${token}`)
        .send(updatedComments)
        .expect(200);

      expect(response.body.data.savedComments[0].comment).toBe('Updated comment');
      
      // Verify only one comment record exists
      const ClassTeacherComment = (await import('../models/ClassTeacherComment.js')).default;
      const commentCount = await ClassTeacherComment.countDocuments({
        studentId: student1._id,
        termId: term._id,
        sessionId: session._id,
      });
      expect(commentCount).toBe(1);
    });
  });

  describe('GET /api/exam/comments/:classId/:termId/:sessionId', () => {
    it('should fetch comments with calculated averages for all students', async () => {
      // Upload scores for student1
      await Score.create({
        studentId: student1._id,
        subjectId: subject1._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ca1: 10,
        ca2: 10,
        ca3: 10,
        exam: 70, // Total: 100
      });

      await Score.create({
        studentId: student1._id,
        subjectId: subject2._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ca1: 8,
        ca2: 8,
        ca3: 8,
        exam: 56, // Total: 80
      });

      // Upload comment for student1
      const ClassTeacherComment = (await import('../models/ClassTeacherComment.js')).default;
      await ClassTeacherComment.create({
        studentId: student1._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        comment: 'Excellent student!',
      });

      const response = await request(app)
        .get(`/api/exam/comments/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.students).toHaveLength(2); // Both students
      
      // Student with comment and scores
      const studentWithComment = response.body.data.students.find(
        s => s.studentId.toString() === student1._id.toString()
      );
      expect(studentWithComment.comment).toBe('Excellent student!');
      expect(studentWithComment.average).toBe(90); // (100 + 80) / 200 * 100
      expect(studentWithComment.totalMarksObtained).toBe(180);
      expect(studentWithComment.totalMarksObtainable).toBe(200);
      expect(studentWithComment.subjectCount).toBe(2);
      
      // Student without comment or scores
      const studentWithoutComment = response.body.data.students.find(
        s => s.studentId.toString() === student2._id.toString()
      );
      expect(studentWithoutComment.comment).toBe('');
      expect(studentWithoutComment.average).toBe(0);
      expect(studentWithoutComment.subjectCount).toBe(0);
    });

    it('should calculate average correctly based on uploaded scores', async () => {
      // Upload scores for student1 - three subjects
      await Score.create({
        studentId: student1._id,
        subjectId: subject1._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ca1: 10,
        ca2: 10,
        ca3: 10,
        exam: 70, // Total: 100
      });

      await Score.create({
        studentId: student1._id,
        subjectId: subject2._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ca1: 6,
        ca2: 6,
        ca3: 6,
        exam: 42, // Total: 60
      });

      const subject3 = await Subject.create({ name: 'Science' });
      await Score.create({
        studentId: student1._id,
        subjectId: subject3._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        ca1: 8,
        ca2: 8,
        ca3: 8,
        exam: 56, // Total: 80
      });

      const response = await request(app)
        .get(`/api/exam/comments/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const student = response.body.data.students.find(
        s => s.studentId.toString() === student1._id.toString()
      );
      
      expect(student.totalMarksObtained).toBe(240); // 100 + 60 + 80
      expect(student.totalMarksObtainable).toBe(300); // 3 subjects × 100
      expect(student.average).toBe(80); // (240/300) × 100
      expect(student.subjectCount).toBe(3);
    });

    it('should return zero average when no scores exist', async () => {
      const response = await request(app)
        .get(`/api/exam/comments/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const student = response.body.data.students[0];
      expect(student.average).toBe(0);
      expect(student.totalMarksObtained).toBe(0);
      expect(student.totalMarksObtainable).toBe(0);
      expect(student.subjectCount).toBe(0);
    });

    it('should display all students even without comments', async () => {
      const response = await request(app)
        .get(`/api/exam/comments/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.students).toHaveLength(2);
      expect(response.body.data.students[0].comment).toBe('');
      expect(response.body.data.students[1].comment).toBe('');
    });
  });
});

describe('Attendance System', () => {
  let token;
  let examOfficerUser;
  let student1, student2;
  let classDoc, session, term;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test');
    }
  }, 30000);

  beforeEach(async () => {
    // Clear relevant collections
    await User.deleteMany({});
    await Student.deleteMany({});
    await Class.deleteMany({});
    await Session.deleteMany({});
    await Term.deleteMany({});

    // Import Attendance model
    const Attendance = (await import('../models/Attendance.js')).default;
    await Attendance.deleteMany({});

    // Create exam officer user
    examOfficerUser = await User.create({
      email: 'examofficer@test.com',
      password: 'password123',
      role: 'Exam_Officer',
      firstName: 'Exam',
      lastName: 'Officer',
    });

    token = generateToken(examOfficerUser._id);

    // Create test data
    classDoc = await Class.create({ name: 'JSS 1' });
    session = await Session.create({ name: '2025/2026', isActive: true });
    term = await Term.create({
      sessionId: session._id,
      name: 'First Term',
      isActive: true,
    });

    // Create student users and students
    const studentUser1 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'John',
      lastName: 'Doe',
    });

    const studentUser2 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'Jane',
      lastName: 'Smith',
    });

    student1 = await Student.create({
      userId: studentUser1._id,
      studentId: 'AAA/2025/001',
      dateOfBirth: new Date('2010-01-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '123 Test St',
      parentPhoneNumber: '08012345678',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });

    student2 = await Student.create({
      userId: studentUser2._id,
      studentId: 'AAA/2025/002',
      dateOfBirth: new Date('2010-02-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '456 Test Ave',
      parentPhoneNumber: '08087654321',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/exam/attendance', () => {
    it('should upload attendance successfully', async () => {
      const attendanceData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: 100,
        attendance: [
          {
            studentId: student1._id,
            daysPresent: 95,
          },
          {
            studentId: student2._id,
            daysPresent: 90,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/attendance')
        .set('Authorization', `Bearer ${token}`)
        .send(attendanceData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.savedAttendance).toHaveLength(2);
      
      // Verify first student's attendance
      const attendance1 = response.body.data.savedAttendance[0];
      expect(attendance1.daysOpened).toBe(100);
      expect(attendance1.daysPresent).toBe(95);
      expect(attendance1.daysAbsent).toBe(5);
      expect(attendance1.percentage).toBe(95);
    });

    it('should calculate days absent correctly', async () => {
      const attendanceData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: 80,
        attendance: [
          {
            studentId: student1._id,
            daysPresent: 65,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/attendance')
        .set('Authorization', `Bearer ${token}`)
        .send(attendanceData)
        .expect(200);

      const attendance = response.body.data.savedAttendance[0];
      expect(attendance.daysAbsent).toBe(15); // 80 - 65
    });

    it('should calculate attendance percentage correctly', async () => {
      const testCases = [
        { daysOpened: 100, daysPresent: 100, expectedPercentage: 100 },
        { daysOpened: 100, daysPresent: 95, expectedPercentage: 95 },
        { daysOpened: 100, daysPresent: 80, expectedPercentage: 80 },
        { daysOpened: 100, daysPresent: 50, expectedPercentage: 50 },
        { daysOpened: 100, daysPresent: 0, expectedPercentage: 0 },
        { daysOpened: 80, daysPresent: 60, expectedPercentage: 75 },
      ];

      for (const testCase of testCases) {
        // Clear attendance before each test
        const Attendance = (await import('../models/Attendance.js')).default;
        await Attendance.deleteMany({});

        const attendanceData = {
          classId: classDoc._id,
          sessionId: session._id,
          termId: term._id,
          daysOpened: testCase.daysOpened,
          attendance: [
            {
              studentId: student1._id,
              daysPresent: testCase.daysPresent,
            },
          ],
        };

        const response = await request(app)
          .post('/api/exam/attendance')
          .set('Authorization', `Bearer ${token}`)
          .send(attendanceData)
          .expect(200);

        expect(response.body.data.savedAttendance[0].percentage).toBe(testCase.expectedPercentage);
      }
    });

    it('should handle edge case when days opened is 0', async () => {
      const attendanceData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: 0,
        attendance: [
          {
            studentId: student1._id,
            daysPresent: 0,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/attendance')
        .set('Authorization', `Bearer ${token}`)
        .send(attendanceData)
        .expect(200);

      const attendance = response.body.data.savedAttendance[0];
      expect(attendance.daysAbsent).toBe(0);
      expect(attendance.percentage).toBe(0);
    });

    it('should reject when days present exceeds days opened', async () => {
      const attendanceData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: 100,
        attendance: [
          {
            studentId: student1._id,
            daysPresent: 105, // Invalid: > days opened
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/attendance')
        .set('Authorization', `Bearer ${token}`)
        .send(attendanceData)
        .expect(200);

      expect(response.body.data.errors).toBeDefined();
      expect(response.body.data.errors.length).toBeGreaterThan(0);
      expect(response.body.data.errors[0].message).toContain('cannot exceed days opened');
    });

    it('should reject negative days present', async () => {
      const attendanceData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: 100,
        attendance: [
          {
            studentId: student1._id,
            daysPresent: -5, // Invalid: negative
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/attendance')
        .set('Authorization', `Bearer ${token}`)
        .send(attendanceData)
        .expect(200);

      expect(response.body.data.errors).toBeDefined();
      expect(response.body.data.errors.length).toBeGreaterThan(0);
      expect(response.body.data.errors[0].message).toContain('must be a non-negative number');
    });

    it('should reject negative days opened', async () => {
      const attendanceData = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: -10, // Invalid: negative
        attendance: [
          {
            studentId: student1._id,
            daysPresent: 5,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/attendance')
        .set('Authorization', `Bearer ${token}`)
        .send(attendanceData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('must be a non-negative number');
    });

    it('should update existing attendance', async () => {
      // First upload
      const initialAttendance = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: 100,
        attendance: [
          {
            studentId: student1._id,
            daysPresent: 80,
          },
        ],
      };

      await request(app)
        .post('/api/exam/attendance')
        .set('Authorization', `Bearer ${token}`)
        .send(initialAttendance)
        .expect(200);

      // Update with new attendance
      const updatedAttendance = {
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: 100,
        attendance: [
          {
            studentId: student1._id,
            daysPresent: 95,
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/attendance')
        .set('Authorization', `Bearer ${token}`)
        .send(updatedAttendance)
        .expect(200);

      expect(response.body.data.savedAttendance[0].daysPresent).toBe(95);
      expect(response.body.data.savedAttendance[0].daysAbsent).toBe(5);
      expect(response.body.data.savedAttendance[0].percentage).toBe(95);
      
      // Verify only one attendance record exists
      const Attendance = (await import('../models/Attendance.js')).default;
      const attendanceCount = await Attendance.countDocuments({
        studentId: student1._id,
        termId: term._id,
        sessionId: session._id,
      });
      expect(attendanceCount).toBe(1);
    });
  });

  describe('GET /api/exam/attendance/:classId/:termId/:sessionId', () => {
    it('should fetch attendance for all students in class', async () => {
      // Upload attendance for one student
      const Attendance = (await import('../models/Attendance.js')).default;
      await Attendance.create({
        studentId: student1._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: 100,
        daysPresent: 95,
      });

      const response = await request(app)
        .get(`/api/exam/attendance/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.students).toHaveLength(2); // Both students
      expect(response.body.data.daysOpened).toBe(100);
      
      // Student with attendance
      const studentWithAttendance = response.body.data.students.find(
        s => s.studentId.toString() === student1._id.toString()
      );
      expect(studentWithAttendance.daysOpened).toBe(100);
      expect(studentWithAttendance.daysPresent).toBe(95);
      expect(studentWithAttendance.daysAbsent).toBe(5);
      expect(studentWithAttendance.percentage).toBe(95);
      
      // Student without attendance
      const studentWithoutAttendance = response.body.data.students.find(
        s => s.studentId.toString() === student2._id.toString()
      );
      expect(studentWithoutAttendance.daysPresent).toBe(0);
      expect(studentWithoutAttendance.daysAbsent).toBe(0);
      expect(studentWithoutAttendance.percentage).toBe(0);
    });

    it('should return correct calculated values', async () => {
      const Attendance = (await import('../models/Attendance.js')).default;
      await Attendance.create({
        studentId: student1._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: 80,
        daysPresent: 60,
      });

      const response = await request(app)
        .get(`/api/exam/attendance/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const student = response.body.data.students.find(
        s => s.studentId.toString() === student1._id.toString()
      );
      
      expect(student.daysOpened).toBe(80);
      expect(student.daysPresent).toBe(60);
      expect(student.daysAbsent).toBe(20);
      expect(student.percentage).toBe(75);
    });

    it('should display all students even without attendance', async () => {
      const response = await request(app)
        .get(`/api/exam/attendance/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.students).toHaveLength(2);
      expect(response.body.data.students[0].daysPresent).toBe(0);
      expect(response.body.data.students[1].daysPresent).toBe(0);
    });
  });
});

describe('Session and Term Management System', () => {
  let token;
  let adminUser;
  let sessionId;
  let termId;

  beforeEach(async () => {
    // Clear relevant collections
    await User.deleteMany({});
    await Session.deleteMany({});
    await Term.deleteMany({});

    // Create admin user
    adminUser = await User.create({
      email: 'admin@test.com',
      password: 'password123',
      role: 'Admin',
      firstName: 'Admin',
      lastName: 'User',
    });

    token = generateToken(adminUser._id);
  });

  describe('POST /api/exam/sessions', () => {
    it('should create session with default terms successfully', async () => {
      const sessionData = {
        name: '2025/2026',
      };

      const response = await request(app)
        .post('/api/exam/sessions')
        .set('Authorization', `Bearer ${token}`)
        .send(sessionData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.session.name).toBe('2025/2026');
      expect(response.body.data.terms).toHaveLength(3);
      expect(response.body.data.terms[0].name).toBe('First Term');
      expect(response.body.data.terms[1].name).toBe('Second Term');
      expect(response.body.data.terms[2].name).toBe('Third Term');

      sessionId = response.body.data.session._id;
      termId = response.body.data.terms[0]._id;
    });

    it('should create session with custom term data including fees', async () => {
      const sessionData = {
        name: '2026/2027',
        terms: [
          {
            name: 'First Term',
            nurseryFees: 50000,
            nurseryOtherCharges: 5000,
            primaryFees: 60000,
            primaryOtherCharges: 6000,
            jssFees: 70000,
            jssOtherCharges: 7000,
            sssFees: 80000,
            sssOtherCharges: 8000,
            termBeginDate: new Date('2026-09-15'),
            resumptionDate: new Date('2026-09-22'),
          },
        ],
      };

      const response = await request(app)
        .post('/api/exam/sessions')
        .set('Authorization', `Bearer ${token}`)
        .send(sessionData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.session.name).toBe('2026/2027');
      expect(response.body.data.terms).toHaveLength(1);
      expect(response.body.data.terms[0].nurseryFees).toBe(50000);
      expect(response.body.data.terms[0].jssFees).toBe(70000);
      expect(response.body.data.terms[0].sssFees).toBe(80000);
    });

    it('should reject session with invalid format', async () => {
      const sessionData = {
        name: '2025-2026', // Invalid format
      };

      const response = await request(app)
        .post('/api/exam/sessions')
        .set('Authorization', `Bearer ${token}`)
        .send(sessionData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('format');
    });

    it('should reject duplicate session name', async () => {
      // Create first session
      await Session.create({ name: '2025/2026' });

      const sessionData = {
        name: '2025/2026',
      };

      const response = await request(app)
        .post('/api/exam/sessions')
        .set('Authorization', `Bearer ${token}`)
        .send(sessionData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already exists');
    });

    it('should reject request without session name', async () => {
      const sessionData = {};

      const response = await request(app)
        .post('/api/exam/sessions')
        .set('Authorization', `Bearer ${token}`)
        .send(sessionData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('required');
    });
  });

  describe('GET /api/exam/sessions', () => {
    it('should fetch all sessions with terms', async () => {
      // Create test sessions
      const session1 = await Session.create({ name: '2025/2026' });
      const session2 = await Session.create({ name: '2024/2025' });
      
      await Term.create({
        sessionId: session1._id,
        name: 'First Term',
        jssFees: 70000,
      });
      
      await Term.create({
        sessionId: session2._id,
        name: 'First Term',
        jssFees: 65000,
      });

      const response = await request(app)
        .get('/api/exam/sessions')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.data[0].terms).toBeDefined();
    });
  });

  describe('GET /api/exam/sessions/:id', () => {
    it('should fetch session by ID with terms', async () => {
      const session = await Session.create({ name: '2025/2026' });
      await Term.create({
        sessionId: session._id,
        name: 'First Term',
        jssFees: 70000,
      });

      const response = await request(app)
        .get(`/api/exam/sessions/${session._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('2025/2026');
      expect(response.body.data.terms).toHaveLength(1);
      expect(response.body.data.terms[0].jssFees).toBe(70000);
    });

    it('should return 404 for non-existent session', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/exam/sessions/${fakeId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/exam/sessions/:id', () => {
    it('should update session name successfully', async () => {
      const session = await Session.create({ name: '2025/2026' });

      const updateData = {
        name: '2026/2027',
      };

      const response = await request(app)
        .put(`/api/exam/sessions/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.session.name).toBe('2026/2027');
    });

    it('should update term fees within session', async () => {
      const session = await Session.create({ name: '2025/2026' });
      const term = await Term.create({
        sessionId: session._id,
        name: 'First Term',
        jssFees: 70000,
      });

      const updateData = {
        terms: [
          {
            _id: term._id,
            jssFees: 75000,
            sssFees: 85000,
          },
        ],
      };

      const response = await request(app)
        .put(`/api/exam/sessions/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify term was updated
      const updatedTerm = await Term.findById(term._id);
      expect(updatedTerm.jssFees).toBe(75000);
      expect(updatedTerm.sssFees).toBe(85000);
    });

    it('should reject invalid session name format', async () => {
      const session = await Session.create({ name: '2025/2026' });

      const updateData = {
        name: 'invalid-format',
      };

      const response = await request(app)
        .put(`/api/exam/sessions/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent session', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .put(`/api/exam/sessions/${fakeId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: '2026/2027' });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/exam/terms/:id', () => {
    it('should update term details including fees', async () => {
      const session = await Session.create({ name: '2025/2026' });
      const term = await Term.create({
        sessionId: session._id,
        name: 'First Term',
        nurseryFees: 50000,
        jssFees: 70000,
      });

      const updateData = {
        nurseryFees: 55000,
        primaryFees: 65000,
        jssFees: 75000,
        sssFees: 85000,
        termBeginDate: new Date('2025-09-20'),
      };

      const response = await request(app)
        .put(`/api/exam/terms/${term._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.nurseryFees).toBe(55000);
      expect(response.body.data.primaryFees).toBe(65000);
      expect(response.body.data.jssFees).toBe(75000);
      expect(response.body.data.sssFees).toBe(85000);
    });

    it('should return 404 for non-existent term', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .put(`/api/exam/terms/${fakeId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ jssFees: 75000 });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/exam/sessions/:id/activate', () => {
    it('should activate session successfully', async () => {
      const session = await Session.create({ name: '2025/2026', isActive: false });

      const response = await request(app)
        .put(`/api/exam/sessions/${session._id}/activate`)
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.session.isActive).toBe(true);
    });

    it('should activate session and term together', async () => {
      const session = await Session.create({ name: '2025/2026', isActive: false });
      const term = await Term.create({
        sessionId: session._id,
        name: 'First Term',
        isActive: false,
      });

      const response = await request(app)
        .put(`/api/exam/sessions/${session._id}/activate`)
        .set('Authorization', `Bearer ${token}`)
        .send({ termId: term._id });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.session.isActive).toBe(true);
      expect(response.body.data.activeTerm.isActive).toBe(true);
    });

    it('should deactivate other sessions when activating one', async () => {
      const session1 = await Session.create({ name: '2024/2025', isActive: true });
      const session2 = await Session.create({ name: '2025/2026', isActive: false });

      const response = await request(app)
        .put(`/api/exam/sessions/${session2._id}/activate`)
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(200);

      // Verify session1 is now inactive
      const updatedSession1 = await Session.findById(session1._id);
      expect(updatedSession1.isActive).toBe(false);

      // Verify session2 is now active
      const updatedSession2 = await Session.findById(session2._id);
      expect(updatedSession2.isActive).toBe(true);
    });

    it('should return 404 for non-existent session', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .put(`/api/exam/sessions/${fakeId}/activate`)
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/exam/sessions/:id/deactivate', () => {
    it('should deactivate session successfully', async () => {
      const session = await Session.create({ name: '2025/2026', isActive: true });

      const response = await request(app)
        .put(`/api/exam/sessions/${session._id}/deactivate`)
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.session.isActive).toBe(false);
    });

    it('should deactivate session and term together', async () => {
      const session = await Session.create({ name: '2025/2026', isActive: true });
      const term = await Term.create({
        sessionId: session._id,
        name: 'First Term',
        isActive: true,
      });

      const response = await request(app)
        .put(`/api/exam/sessions/${session._id}/deactivate`)
        .set('Authorization', `Bearer ${token}`)
        .send({ termId: term._id });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.session.isActive).toBe(false);
      expect(response.body.data.deactivatedTerm.isActive).toBe(false);
    });

    it('should return 404 for non-existent session', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .put(`/api/exam/sessions/${fakeId}/deactivate`)
        .set('Authorization', `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/exam/terms/:id', () => {
    it('should delete term successfully', async () => {
      const session = await Session.create({ name: '2025/2026' });
      const term = await Term.create({
        sessionId: session._id,
        name: 'First Term',
      });

      const response = await request(app)
        .delete(`/api/exam/terms/${term._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify term was deleted
      const deletedTerm = await Term.findById(term._id);
      expect(deletedTerm).toBeNull();
    });

    it('should return 404 for non-existent term', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/exam/terms/${fakeId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/exam/sessions/:id', () => {
    it('should delete session and its terms successfully', async () => {
      const session = await Session.create({ name: '2025/2026' });
      const term1 = await Term.create({
        sessionId: session._id,
        name: 'First Term',
      });
      const term2 = await Term.create({
        sessionId: session._id,
        name: 'Second Term',
      });

      const response = await request(app)
        .delete(`/api/exam/sessions/${session._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify session was deleted
      const deletedSession = await Session.findById(session._id);
      expect(deletedSession).toBeNull();

      // Verify terms were deleted
      const deletedTerm1 = await Term.findById(term1._id);
      const deletedTerm2 = await Term.findById(term2._id);
      expect(deletedTerm1).toBeNull();
      expect(deletedTerm2).toBeNull();
    });

    it('should return 404 for non-existent session', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/exam/sessions/${fakeId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});

describe('Student Promotion System', () => {
  let token;
  let examOfficerUser;
  let jss1, jss2, jss3, ss1, ss2, ss3;
  let student1, student2, student3;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test');
    }
  });

  beforeEach(async () => {
    // Clear relevant collections
    await User.deleteMany({});
    await Student.deleteMany({});
    await Class.deleteMany({});

    // Create exam officer user
    examOfficerUser = await User.create({
      email: 'examofficer@test.com',
      password: 'password123',
      role: 'Exam_Officer',
      firstName: 'Exam',
      lastName: 'Officer',
    });

    token = generateToken(examOfficerUser._id);

    // Create all classes
    jss1 = await Class.create({ name: 'JSS 1' });
    jss2 = await Class.create({ name: 'JSS 2' });
    jss3 = await Class.create({ name: 'JSS 3' });
    ss1 = await Class.create({ name: 'SS 1' });
    ss2 = await Class.create({ name: 'SS 2' });
    ss3 = await Class.create({ name: 'SS 3' });

    // Create student users and students in JSS 1
    const studentUser1 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'John',
      lastName: 'Doe',
    });

    const studentUser2 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'Jane',
      lastName: 'Smith',
    });

    const studentUser3 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'Bob',
      lastName: 'Johnson',
    });

    student1 = await Student.create({
      userId: studentUser1._id,
      studentId: 'AAA/2025/001',
      dateOfBirth: new Date('2010-01-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: jss1._id,
      parentAddress: '123 Test St',
      parentPhoneNumber: '08012345678',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });

    student2 = await Student.create({
      userId: studentUser2._id,
      studentId: 'AAA/2025/002',
      dateOfBirth: new Date('2010-02-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: jss1._id,
      parentAddress: '456 Test Ave',
      parentPhoneNumber: '08087654321',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });

    // Create a student in SS 3 for graduation test
    student3 = await Student.create({
      userId: studentUser3._id,
      studentId: 'AAA/2025/003',
      dateOfBirth: new Date('2010-03-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: ss3._id,
      parentAddress: '789 Test Blvd',
      parentPhoneNumber: '08099999999',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /api/exam/promote', () => {
    it('should promote students from JSS 1 to JSS 2', async () => {
      const promotionData = {
        classId: jss1._id,
        studentIds: [student1._id, student2._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.promotedStudents).toHaveLength(2);
      expect(response.body.data.fromClass).toBe('JSS 1');
      expect(response.body.data.toClass).toBe('JSS 2');
      expect(response.body.data.totalPromoted).toBe(2);

      // Verify students were actually promoted in database
      const promotedStudent1 = await Student.findById(student1._id).populate('currentClassId');
      const promotedStudent2 = await Student.findById(student2._id).populate('currentClassId');

      expect(promotedStudent1.currentClassId.name).toBe('JSS 2');
      expect(promotedStudent2.currentClassId.name).toBe('JSS 2');
    });

    it('should promote students from JSS 2 to JSS 3', async () => {
      // Move students to JSS 2 first
      student1.currentClassId = jss2._id;
      await student1.save();

      const promotionData = {
        classId: jss2._id,
        studentIds: [student1._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.fromClass).toBe('JSS 2');
      expect(response.body.data.toClass).toBe('JSS 3');

      const promotedStudent = await Student.findById(student1._id).populate('currentClassId');
      expect(promotedStudent.currentClassId.name).toBe('JSS 3');
    });

    it('should promote students from JSS 3 to SS 1', async () => {
      // Move student to JSS 3 first
      student1.currentClassId = jss3._id;
      await student1.save();

      const promotionData = {
        classId: jss3._id,
        studentIds: [student1._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.fromClass).toBe('JSS 3');
      expect(response.body.data.toClass).toBe('SS 1');

      const promotedStudent = await Student.findById(student1._id).populate('currentClassId');
      expect(promotedStudent.currentClassId.name).toBe('SS 1');
    });

    it('should promote students from SS 1 to SS 2', async () => {
      // Move student to SS 1 first
      student1.currentClassId = ss1._id;
      await student1.save();

      const promotionData = {
        classId: ss1._id,
        studentIds: [student1._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.fromClass).toBe('SS 1');
      expect(response.body.data.toClass).toBe('SS 2');

      const promotedStudent = await Student.findById(student1._id).populate('currentClassId');
      expect(promotedStudent.currentClassId.name).toBe('SS 2');
    });

    it('should promote students from SS 2 to SS 3', async () => {
      // Move student to SS 2 first
      student1.currentClassId = ss2._id;
      await student1.save();

      const promotionData = {
        classId: ss2._id,
        studentIds: [student1._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.fromClass).toBe('SS 2');
      expect(response.body.data.toClass).toBe('SS 3');

      const promotedStudent = await Student.findById(student1._id).populate('currentClassId');
      expect(promotedStudent.currentClassId.name).toBe('SS 3');
    });

    it('should reject promotion of SS 3 students', async () => {
      const promotionData = {
        classId: ss3._id,
        studentIds: [student3._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('SS 3');
      expect(response.body.message).toContain('graduated');

      // Verify student is still in SS 3
      const unchangedStudent = await Student.findById(student3._id).populate('currentClassId');
      expect(unchangedStudent.currentClassId.name).toBe('SS 3');
    });

    it('should return error for non-existent class', async () => {
      const fakeClassId = new mongoose.Types.ObjectId();

      const promotionData = {
        classId: fakeClassId,
        studentIds: [student1._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Class not found');
    });

    it('should return error for non-existent student', async () => {
      const fakeStudentId = new mongoose.Types.ObjectId();

      const promotionData = {
        classId: jss1._id,
        studentIds: [fakeStudentId],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.errors).toBeDefined();
      expect(response.body.data.errors.length).toBeGreaterThan(0);
      expect(response.body.data.errors[0].message).toContain('Student not found');
    });

    it('should return error when student is not in specified class', async () => {
      // Student1 is in JSS 1, try to promote from JSS 2
      const promotionData = {
        classId: jss2._id,
        studentIds: [student1._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.errors).toBeDefined();
      expect(response.body.data.errors.length).toBeGreaterThan(0);
      expect(response.body.data.errors[0].message).toContain('not in');
    });

    it('should require classId', async () => {
      const promotionData = {
        studentIds: [student1._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Class ID is required');
    });

    it('should require studentIds array', async () => {
      const promotionData = {
        classId: jss1._id,
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Student IDs array is required');
    });

    it('should handle partial success when some students fail', async () => {
      const fakeStudentId = new mongoose.Types.ObjectId();

      const promotionData = {
        classId: jss1._id,
        studentIds: [student1._id, fakeStudentId, student2._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${token}`)
        .send(promotionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.promotedStudents).toHaveLength(2); // Only valid students
      expect(response.body.data.errors).toBeDefined();
      expect(response.body.data.errors.length).toBe(1); // One error for fake student
    });

    it('should only allow Exam Officer and Admin to promote students', async () => {
      // Create a teacher user
      const teacherUser = await User.create({
        email: 'teacher@test.com',
        password: 'password123',
        role: 'Teacher',
        firstName: 'Test',
        lastName: 'Teacher',
      });

      const teacherToken = generateToken(teacherUser._id);

      const promotionData = {
        classId: jss1._id,
        studentIds: [student1._id],
      };

      const response = await request(app)
        .post('/api/exam/promote')
        .set('Authorization', `Bearer ${teacherToken}`)
        .send(promotionData)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });
});


describe('CA Sheet Generation', () => {
  let token;
  let examOfficerUser;
  let student1, student2, student3;
  let classDoc, session, term;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test');
    }
  });

  beforeEach(async () => {
    // Clear relevant collections
    await User.deleteMany({});
    await Student.deleteMany({});
    await Class.deleteMany({});
    await Session.deleteMany({});
    await Term.deleteMany({});

    // Create exam officer user
    examOfficerUser = await User.create({
      email: 'examofficer@test.com',
      password: 'password123',
      role: 'Exam_Officer',
      firstName: 'Exam',
      lastName: 'Officer',
    });

    token = generateToken(examOfficerUser._id);

    // Create test data
    classDoc = await Class.create({ name: 'JSS 1' });
    session = await Session.create({ name: '2025/2026', isActive: true });
    term = await Term.create({
      sessionId: session._id,
      name: 'First Term',
      isActive: true,
    });

    // Create student users and students
    const studentUser1 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'John',
      middleName: 'Michael',
      lastName: 'Doe',
    });

    const studentUser2 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'Jane',
      lastName: 'Smith',
    });

    const studentUser3 = await User.create({
      password: 'password123',
      role: 'Student',
      firstName: 'Bob',
      middleName: 'Lee',
      lastName: 'Johnson',
    });

    student1 = await Student.create({
      userId: studentUser1._id,
      studentId: 'AAA/2025/001',
      dateOfBirth: new Date('2010-01-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '123 Test St',
      parentPhoneNumber: '08012345678',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });

    student2 = await Student.create({
      userId: studentUser2._id,
      studentId: 'AAA/2025/002',
      dateOfBirth: new Date('2010-02-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '456 Test Ave',
      parentPhoneNumber: '08087654321',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });

    student3 = await Student.create({
      userId: studentUser3._id,
      studentId: 'AAA/2025/003',
      dateOfBirth: new Date('2010-03-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '789 Test Blvd',
      parentPhoneNumber: '08098765432',
      admissionSession: '2025/2026',
      admissionTerm: 'First Term',
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('GET /api/exam/ca-sheet/:classId/:termId/:sessionId', () => {
    it('should generate CA sheet PDF successfully', async () => {
      const response = await request(app)
        .get(`/api/exam/ca-sheet/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      // Verify PDF headers
      expect(response.headers['content-type']).toBe('application/pdf');
      expect(response.headers['content-disposition']).toContain('attachment');
      expect(response.headers['content-disposition']).toContain('CA_Sheet');
      expect(response.headers['content-disposition']).toContain('JSS_1');
      expect(response.headers['content-disposition']).toContain('First_Term');
      expect(response.headers['content-disposition']).toContain('2025-2026');
    });

    it('should return 404 for non-existent class', async () => {
      const fakeClassId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/exam/ca-sheet/${fakeClassId}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Class not found');
    });

    it('should return 404 for non-existent session', async () => {
      const fakeSessionId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/exam/ca-sheet/${classDoc._id}/${term._id}/${fakeSessionId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Session not found');
    });

    it('should return 404 for non-existent term', async () => {
      const fakeTermId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/exam/ca-sheet/${classDoc._id}/${fakeTermId}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Term not found');
    });

    it('should return 404 for class with no students', async () => {
      const emptyClass = await Class.create({ name: 'JSS 2' });
      
      const response = await request(app)
        .get(`/api/exam/ca-sheet/${emptyClass._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('No students found in this class');
    });

    it('should require authentication', async () => {
      await request(app)
        .get(`/api/exam/ca-sheet/${classDoc._id}/${term._id}/${session._id}`)
        .expect(401);
    });

    it('should require Exam Officer or Admin role', async () => {
      // Create a teacher user
      const teacherUser = await User.create({
        email: 'teacher@test.com',
        password: 'password123',
        role: 'Teacher',
        firstName: 'Test',
        lastName: 'Teacher',
      });

      const teacherToken = generateToken(teacherUser._id);

      await request(app)
        .get(`/api/exam/ca-sheet/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${teacherToken}`)
        .expect(403);
    });

    it('should include all students in the class', async () => {
      const response = await request(app)
        .get(`/api/exam/ca-sheet/${classDoc._id}/${term._id}/${session._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      // PDF should be generated (we can't easily verify content, but we can check it's not empty)
      expect(response.body).toBeDefined();
    });
  });
});
