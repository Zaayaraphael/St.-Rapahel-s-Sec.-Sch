import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../server.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Class from '../models/Class.js';
import Session from '../models/Session.js';
import Term from '../models/Term.js';
import Score from '../models/Score.js';
import Subject from '../models/Subject.js';
import Attendance from '../models/Attendance.js';
import Rating from '../models/Rating.js';
import ClassTeacherComment from '../models/ClassTeacherComment.js';
import Timetable from '../models/Timetable.js';
import ExamTimetable from '../models/ExamTimetable.js';
import ResultAccessControl from '../models/ResultAccessControl.js';
import { generateToken } from '../utils/auth.js';

let mongoServer;
let studentToken;
let studentId;
let classId;
let sessionId;
let termId;
let mathSubjectId;
let englishSubjectId;

beforeAll(async () => {
  // Setup in-memory MongoDB
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);

  // Create test class
  const testClass = await Class.create({ name: 'JSS 1' });
  classId = testClass._id;

  // Create test session
  const testSession = await Session.create({
    name: '2025/2026',
    isActive: true,
  });
  sessionId = testSession._id;

  // Create test term
  const testTerm = await Term.create({
    sessionId: testSession._id,
    name: 'First Term',
    isActive: true,
    jssFees: 50000,
    jssOtherCharges: 10000,
    termBeginDate: new Date('2025-01-15'),
    resumptionDate: new Date('2025-04-15'),
  });
  termId = testTerm._id;

  // Create test subjects
  const mathSubject = await Subject.create({ name: 'Mathematics' });
  const englishSubject = await Subject.create({ name: 'English Language' });
  mathSubjectId = mathSubject._id;
  englishSubjectId = englishSubject._id;

  // Create student user
  const studentUser = await User.create({
    firstName: 'John',
    middleName: 'Doe',
    lastName: 'Smith',
    password: 'hashedpassword',
    role: 'Student',
    photo: '/uploads/photos/student1.jpg',
  });

  // Create student
  const student = await Student.create({
    userId: studentUser._id,
    studentId: 'AAA/2025/001',
    dateOfBirth: new Date('2010-05-15'),
    countryOfOrigin: 'Nigeria',
    stateOfOrigin: 'Benue',
    currentClassId: testClass._id,
    parentAddress: '123 Test Street, Makurdi',
    parentPhoneNumber: '08012345678',
    admissionSession: '2025/2026',
    admissionTerm: 'First Term',
  });
  studentId = student._id;

  studentToken = generateToken(studentUser._id);
}, 60000);

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});

afterEach(async () => {
  // Clean up test data after each test
  await Score.deleteMany({});
  await Attendance.deleteMany({});
  await Rating.deleteMany({});
  await ClassTeacherComment.deleteMany({});
  await Timetable.deleteMany({});
  await ExamTimetable.deleteMany({});
  await ResultAccessControl.deleteMany({});
});

describe('Student Endpoints', () => {
  describe('GET /api/student/profile', () => {
    it('should get student profile successfully', async () => {
      const response = await request(app)
        .get('/api/student/profile')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('studentId', 'AAA/2025/001');
      expect(response.body.data).toHaveProperty('firstName', 'John');
      expect(response.body.data).toHaveProperty('lastName', 'Smith');
      expect(response.body.data).toHaveProperty('currentClass', 'JSS 1');
      expect(response.body.data).toHaveProperty('currentSession', '2025/2026');
      expect(response.body.data).toHaveProperty('currentTerm', 'First Term');
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/student/profile')
        .expect(401);
    });
  });

  describe('GET /api/student/results/access-status', () => {
    it('should get result access status successfully', async () => {
      // Create result access control
      await ResultAccessControl.create({
        sessionId,
        termId,
        resultType: 'Termly',
        printingEnabled: true,
      });

      await ResultAccessControl.create({
        sessionId,
        resultType: 'Yearly',
        printingEnabled: false,
      });

      const response = await request(app)
        .get('/api/student/results/access-status')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('termlyAccess', true);
      expect(response.body.data).toHaveProperty('yearlyAccess', false);
      expect(response.body.data).toHaveProperty('activeSession', '2025/2026');
      expect(response.body.data).toHaveProperty('activeTerm', 'First Term');
    });
  });

  describe('GET /api/student/results/termly/:sessionId/:termId', () => {
    beforeEach(async () => {
      // Create test scores
      await Score.create({
        studentId,
        subjectId: mathSubjectId,
        classId,
        sessionId,
        termId,
        ca1: 8,
        ca2: 9,
        ca3: 7,
        exam: 65,
        total: 89,
        grade: 'A1',
        remark: 'Pass',
      });

      await Score.create({
        studentId,
        subjectId: englishSubjectId,
        classId,
        sessionId,
        termId,
        ca1: 7,
        ca2: 8,
        ca3: 8,
        exam: 60,
        total: 83,
        grade: 'B2',
        remark: 'Pass',
      });

      // Create test attendance
      await Attendance.create({
        studentId,
        classId,
        sessionId,
        termId,
        daysOpened: 80,
        daysPresent: 75,
        daysAbsent: 5,
        percentage: 93.75,
      });

      // Create test ratings
      await Rating.create({
        studentId,
        classId,
        sessionId,
        termId,
        honesty: 4,
        neatness: 5,
        punctuality: 3,
        reliability: 4,
        cooperation: 5,
        games: 4,
        creativity: 3,
        handwriting: 4,
        verbalFluency: 4,
        perceptualAbility: 3,
      });

      // Create test class teacher comment
      await ClassTeacherComment.create({
        studentId,
        classId,
        sessionId,
        termId,
        comment: 'John is a hardworking student who shows great potential.',
      });
    });

    it('should get termly results successfully', async () => {
      const response = await request(app)
        .get(`/api/student/results/termly/${sessionId}/${termId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.student).toHaveProperty('studentId', 'AAA/2025/001');
      expect(response.body.data).toHaveProperty('session', '2025/2026');
      expect(response.body.data).toHaveProperty('term', 'First Term');
      expect(response.body.data.scores).toHaveLength(2);
      expect(response.body.data.attendance).toHaveProperty('percentage', 93.75);
      expect(response.body.data.ratings).toHaveProperty('honesty', 4);
      expect(response.body.data).toHaveProperty('classTeacherComment', 'John is a hardworking student who shows great potential.');
      expect(response.body.data).toHaveProperty('studentAverage', 86);
      expect(response.body.data).toHaveProperty('principalComment', 'An excellent result');
      expect(response.body.data).toHaveProperty('decision', 'PASS');
    });

    it('should return 404 for invalid session/term', async () => {
      const invalidId = new mongoose.Types.ObjectId();
      await request(app)
        .get(`/api/student/results/termly/${invalidId}/${termId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(404);
    });
  });

  describe('GET /api/student/results/yearly/:sessionId', () => {
    beforeEach(async () => {
      // Create scores for multiple terms
      const term2 = await Term.create({
        sessionId,
        name: 'Second Term',
        isActive: false,
      });

      const term3 = await Term.create({
        sessionId,
        name: 'Third Term',
        isActive: false,
      });

      // First term scores (average: 86)
      await Score.create({
        studentId,
        subjectId: mathSubjectId,
        classId,
        sessionId,
        termId,
        ca1: 8,
        ca2: 9,
        ca3: 7,
        exam: 65,
        total: 89,
        grade: 'A1',
        remark: 'Pass',
      });

      await Score.create({
        studentId,
        subjectId: englishSubjectId,
        classId,
        sessionId,
        termId,
        ca1: 7,
        ca2: 8,
        ca3: 8,
        exam: 60,
        total: 83,
        grade: 'B2',
        remark: 'Pass',
      });

      // Second term scores (average: 80)
      await Score.create({
        studentId,
        subjectId: mathSubjectId,
        classId,
        sessionId,
        termId: term2._id,
        ca1: 7,
        ca2: 8,
        ca3: 8,
        exam: 60,
        total: 83,
        grade: 'B2',
        remark: 'Pass',
      });

      await Score.create({
        studentId,
        subjectId: englishSubjectId,
        classId,
        sessionId,
        termId: term2._id,
        ca1: 6,
        ca2: 7,
        ca3: 7,
        exam: 57,
        total: 77,
        grade: 'B3',
        remark: 'Pass',
      });

      // Third term scores (average: 75)
      await Score.create({
        studentId,
        subjectId: mathSubjectId,
        classId,
        sessionId,
        termId: term3._id,
        ca1: 6,
        ca2: 7,
        ca3: 7,
        exam: 55,
        total: 75,
        grade: 'B3',
        remark: 'Pass',
      });

      await Score.create({
        studentId,
        subjectId: englishSubjectId,
        classId,
        sessionId,
        termId: term3._id,
        ca1: 6,
        ca2: 7,
        ca3: 7,
        exam: 55,
        total: 75,
        grade: 'B3',
        remark: 'Pass',
      });
    });

    it('should get yearly results successfully', async () => {
      const response = await request(app)
        .get(`/api/student/results/yearly/${sessionId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.student).toHaveProperty('studentId', 'AAA/2025/001');
      expect(response.body.data).toHaveProperty('session', '2025/2026');
      expect(response.body.data.termAverages).toHaveLength(3);
      expect(response.body.data).toHaveProperty('annualAverage', 80.33);
      expect(response.body.data).toHaveProperty('promotionDecision', 'PROMOTED TO THE NEXT CLASS');
    });
  });

  describe('GET /api/student/timetable', () => {
    beforeEach(async () => {
      // Create test timetable
      await Timetable.create({
        classId,
        sessionId,
        termId,
        slots: [
          {
            dayOfWeek: 'Monday',
            startTime: '08:00',
            endTime: '09:00',
            subjectId: mathSubjectId,
            slotType: 'Class',
          },
          {
            dayOfWeek: 'Monday',
            startTime: '09:00',
            endTime: '10:00',
            subjectId: englishSubjectId,
            slotType: 'Class',
          },
          {
            dayOfWeek: 'Monday',
            startTime: '10:00',
            endTime: '10:30',
            slotType: 'Break',
          },
        ],
      });
    });

    it('should get class timetable successfully', async () => {
      const response = await request(app)
        .get('/api/student/timetable')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('class', 'JSS 1');
      expect(response.body.data).toHaveProperty('session', '2025/2026');
      expect(response.body.data).toHaveProperty('term', 'First Term');
      expect(response.body.data.slots).toHaveLength(3);
      expect(response.body.data.slots[0]).toHaveProperty('subject', 'Mathematics');
      expect(response.body.data.slots[1]).toHaveProperty('subject', 'English Language');
      expect(response.body.data.slots[2]).toHaveProperty('slotType', 'Break');
    });
  });

  describe('GET /api/student/exam-timetable', () => {
    beforeEach(async () => {
      // Create test exam timetable
      await ExamTimetable.create({
        classId,
        sessionId,
        termId,
        examStartDate: new Date('2025-03-15'),
        examEndDate: new Date('2025-03-20'),
        instructions: 'All students must arrive 30 minutes before exam time.',
        includeInstructions: true,
        examDays: [
          {
            examDate: new Date('2025-03-15'),
            dayOfWeek: 'Monday',
            papers: [
              {
                subjectId: mathSubjectId,
                startTime: '09:00',
                endTime: '11:00',
                duration: '2 hours',
                paperOrder: 1,
              },
            ],
          },
          {
            examDate: new Date('2025-03-16'),
            dayOfWeek: 'Tuesday',
            papers: [
              {
                subjectId: englishSubjectId,
                startTime: '09:00',
                endTime: '11:00',
                duration: '2 hours',
                paperOrder: 1,
              },
            ],
          },
        ],
      });
    });

    it('should get exam timetable successfully', async () => {
      const response = await request(app)
        .get('/api/student/exam-timetable')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('class', 'JSS 1');
      expect(response.body.data).toHaveProperty('session', '2025/2026');
      expect(response.body.data).toHaveProperty('term', 'First Term');
      expect(response.body.data).toHaveProperty('instructions', 'All students must arrive 30 minutes before exam time.');
      expect(response.body.data.examDays).toHaveLength(2);
      expect(response.body.data.examDays[0].papers[0]).toHaveProperty('subject', 'Mathematics');
      expect(response.body.data.examDays[1].papers[0]).toHaveProperty('subject', 'English Language');
    });
  });

  describe('GET /api/student/attendance/:sessionId/:termId', () => {
    beforeEach(async () => {
      // Create test attendance
      await Attendance.create({
        studentId,
        classId,
        sessionId,
        termId,
        daysOpened: 80,
        daysPresent: 75,
        daysAbsent: 5,
        percentage: 93.75,
      });
    });

    it('should get attendance record successfully', async () => {
      const response = await request(app)
        .get(`/api/student/attendance/${sessionId}/${termId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.student).toHaveProperty('studentId', 'AAA/2025/001');
      expect(response.body.data).toHaveProperty('session', '2025/2026');
      expect(response.body.data).toHaveProperty('term', 'First Term');
      expect(response.body.data).toHaveProperty('daysOpened', 80);
      expect(response.body.data).toHaveProperty('daysPresent', 75);
      expect(response.body.data).toHaveProperty('daysAbsent', 5);
      expect(response.body.data).toHaveProperty('percentage', 93.75);
    });

    it('should return 404 for non-existent attendance record', async () => {
      const invalidTermId = new mongoose.Types.ObjectId();
      await request(app)
        .get(`/api/student/attendance/${sessionId}/${invalidTermId}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(404);
    });
  });
});