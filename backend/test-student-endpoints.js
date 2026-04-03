import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Student from './models/Student.js';
import Class from './models/Class.js';
import Session from './models/Session.js';
import Term from './models/Term.js';
import Score from './models/Score.js';
import Subject from './models/Subject.js';
import Attendance from './models/Attendance.js';
import Rating from './models/Rating.js';
import ClassTeacherComment from './models/ClassTeacherComment.js';
import Timetable from './models/Timetable.js';
import ExamTimetable from './models/ExamTimetable.js';
import ResultAccessControl from './models/ResultAccessControl.js';

// Connect to database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test');
    console.log('MongoDB connected for testing');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Test data setup
const setupTestData = async () => {
  try {
    console.log('Setting up test data...');

    // Clear existing data
    await User.deleteMany({});
    await Student.deleteMany({});
    await Class.deleteMany({});
    await Session.deleteMany({});
    await Term.deleteMany({});
    await Score.deleteMany({});
    await Subject.deleteMany({});
    await Attendance.deleteMany({});
    await Rating.deleteMany({});
    await ClassTeacherComment.deleteMany({});
    await Timetable.deleteMany({});
    await ExamTimetable.deleteMany({});
    await ResultAccessControl.deleteMany({});

    // Create test class
    const testClass = await Class.create({
      name: 'JSS 1',
    });

    // Create test session
    const testSession = await Session.create({
      name: '2025/2026',
      isActive: true,
    });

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

    // Create test user for student
    const testUser = await User.create({
      firstName: 'John',
      middleName: 'Doe',
      lastName: 'Smith',
      password: 'password123',
      role: 'Student',
      photo: '/uploads/photos/student1.jpg',
    });

    // Create test student
    const testStudent = await Student.create({
      userId: testUser._id,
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

    // Create test subjects
    const mathSubject = await Subject.create({ name: 'Mathematics' });
    const englishSubject = await Subject.create({ name: 'English Language' });

    // Create test scores
    await Score.create({
      studentId: testStudent._id,
      subjectId: mathSubject._id,
      classId: testClass._id,
      sessionId: testSession._id,
      termId: testTerm._id,
      ca1: 8,
      ca2: 9,
      ca3: 7,
      exam: 65,
    });

    await Score.create({
      studentId: testStudent._id,
      subjectId: englishSubject._id,
      classId: testClass._id,
      sessionId: testSession._id,
      termId: testTerm._id,
      ca1: 7,
      ca2: 8,
      ca3: 8,
      exam: 60,
    });

    // Create test attendance
    await Attendance.create({
      studentId: testStudent._id,
      classId: testClass._id,
      sessionId: testSession._id,
      termId: testTerm._id,
      daysOpened: 80,
      daysPresent: 75,
    });

    // Create test ratings
    await Rating.create({
      studentId: testStudent._id,
      classId: testClass._id,
      sessionId: testSession._id,
      termId: testTerm._id,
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
      studentId: testStudent._id,
      classId: testClass._id,
      sessionId: testSession._id,
      termId: testTerm._id,
      comment: 'John is a hardworking student who shows great potential.',
    });

    // Create test timetable
    await Timetable.create({
      classId: testClass._id,
      sessionId: testSession._id,
      termId: testTerm._id,
      slots: [
        {
          dayOfWeek: 'Monday',
          startTime: '08:00',
          endTime: '09:00',
          subjectId: mathSubject._id,
          slotType: 'Class',
        },
        {
          dayOfWeek: 'Monday',
          startTime: '09:00',
          endTime: '10:00',
          subjectId: englishSubject._id,
          slotType: 'Class',
        },
      ],
    });

    // Create test exam timetable
    await ExamTimetable.create({
      classId: testClass._id,
      sessionId: testSession._id,
      termId: testTerm._id,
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
              subjectId: mathSubject._id,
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
              subjectId: englishSubject._id,
              startTime: '09:00',
              endTime: '11:00',
              duration: '2 hours',
              paperOrder: 1,
            },
          ],
        },
      ],
    });

    // Create result access control
    await ResultAccessControl.create({
      sessionId: testSession._id,
      termId: testTerm._id,
      resultType: 'Termly',
      printingEnabled: true,
    });

    await ResultAccessControl.create({
      sessionId: testSession._id,
      resultType: 'Yearly',
      printingEnabled: false,
    });

    console.log('Test data setup completed successfully!');
    
    return {
      testUser,
      testStudent,
      testClass,
      testSession,
      testTerm,
      mathSubject,
      englishSubject,
    };
  } catch (error) {
    console.error('Error setting up test data:', error);
    throw error;
  }
};

// Test student endpoints
const testStudentEndpoints = async () => {
  try {
    await connectDB();
    const testData = await setupTestData();

    console.log('\n=== Testing Student Endpoints ===\n');

    // Import the app after database connection
    const app = (await import('./server.js')).default;
    const request = (await import('supertest')).default;

    // Generate JWT token for authentication
    const jwt = (await import('jsonwebtoken')).default;
    const token = jwt.sign(
      { id: testData.testUser._id },
      process.env.JWT_SECRET || 'test_secret',
      { expiresIn: '1h' }
    );

    console.log('1. Testing GET /api/student/profile');
    const profileResponse = await request(app)
      .get('/api/student/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    console.log('Profile Response:', JSON.stringify(profileResponse.body, null, 2));

    console.log('\n2. Testing GET /api/student/results/access-status');
    const accessResponse = await request(app)
      .get('/api/student/results/access-status')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    console.log('Access Status Response:', JSON.stringify(accessResponse.body, null, 2));

    console.log('\n3. Testing GET /api/student/results/termly/:sessionId/:termId');
    const termlyResponse = await request(app)
      .get(`/api/student/results/termly/${testData.testSession._id}/${testData.testTerm._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    console.log('Termly Results Response:', JSON.stringify(termlyResponse.body, null, 2));

    console.log('\n4. Testing GET /api/student/results/yearly/:sessionId');
    const yearlyResponse = await request(app)
      .get(`/api/student/results/yearly/${testData.testSession._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    console.log('Yearly Results Response:', JSON.stringify(yearlyResponse.body, null, 2));

    console.log('\n5. Testing GET /api/student/timetable');
    const timetableResponse = await request(app)
      .get('/api/student/timetable')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    console.log('Timetable Response:', JSON.stringify(timetableResponse.body, null, 2));

    console.log('\n6. Testing GET /api/student/exam-timetable');
    const examTimetableResponse = await request(app)
      .get('/api/student/exam-timetable')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    console.log('Exam Timetable Response:', JSON.stringify(examTimetableResponse.body, null, 2));

    console.log('\n7. Testing GET /api/student/attendance/:sessionId/:termId');
    const attendanceResponse = await request(app)
      .get(`/api/student/attendance/${testData.testSession._id}/${testData.testTerm._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    console.log('Attendance Response:', JSON.stringify(attendanceResponse.body, null, 2));

    console.log('\n=== All Student Endpoint Tests Completed Successfully! ===');

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

// Run tests
testStudentEndpoints();