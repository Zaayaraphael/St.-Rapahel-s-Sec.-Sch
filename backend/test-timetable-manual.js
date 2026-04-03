import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { 
  createTimetable, 
  getTimetables, 
  getTimetableById,
  deleteTimetable 
} from './controllers/examController.js';
import Class from './models/Class.js';
import Session from './models/Session.js';
import Term from './models/Term.js';
import Subject from './models/Subject.js';
import Staff from './models/Staff.js';
import User from './models/User.js';
import Timetable from './models/Timetable.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Mock request and response objects
const createMockReq = (body = {}, params = {}, query = {}) => ({
  body,
  params,
  query,
  user: { id: 'test-user-id', role: 'Exam_Officer' }
});

const createMockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.setHeader = jest.fn().mockReturnValue(res);
  res.pipe = jest.fn().mockReturnValue(res);
  return res;
};

// Test data setup
const setupTestData = async () => {
  console.log('Setting up test data...');
  
  // Create test class
  const testClass = await Class.findOneAndUpdate(
    { name: 'JSS 1' },
    { name: 'JSS 1' },
    { upsert: true, new: true }
  );

  // Create test session
  const testSession = await Session.findOneAndUpdate(
    { name: '2025/2026' },
    { name: '2025/2026', isActive: true },
    { upsert: true, new: true }
  );

  // Create test term
  const testTerm = await Term.findOneAndUpdate(
    { sessionId: testSession._id, name: 'First Term' },
    { 
      sessionId: testSession._id, 
      name: 'First Term',
      isActive: true 
    },
    { upsert: true, new: true }
  );

  // Create test subjects
  const mathSubject = await Subject.findOneAndUpdate(
    { name: 'Mathematics' },
    { name: 'Mathematics' },
    { upsert: true, new: true }
  );

  const englishSubject = await Subject.findOneAndUpdate(
    { name: 'English Language' },
    { name: 'English Language' },
    { upsert: true, new: true }
  );

  // Create test teacher user
  const teacherUser = await User.findOneAndUpdate(
    { email: 'teacher@test.com' },
    {
      email: 'teacher@test.com',
      password: 'hashedpassword',
      role: 'Teacher',
      firstName: 'John',
      lastName: 'Doe'
    },
    { upsert: true, new: true }
  );

  // Create test staff
  const testStaff = await Staff.findOneAndUpdate(
    { userId: teacherUser._id },
    {
      userId: teacherUser._id,
      nationality: 'Nigerian',
      state: 'Benue',
      localGovernment: 'Ushongo',
      dateOfBirth: new Date('1985-01-01'),
      department: 'Science',
      phoneNumber: '08012345678',
      address: 'Test Address',
      emergencyContact: '08087654321'
    },
    { upsert: true, new: true }
  );

  return {
    classId: testClass._id,
    sessionId: testSession._id,
    termId: testTerm._id,
    mathSubjectId: mathSubject._id,
    englishSubjectId: englishSubject._id,
    teacherId: testStaff._id
  };
};

// Test functions
const testCreateTimetable = async (testData) => {
  console.log('\n=== Testing Create Timetable ===');
  
  const slots = [
    {
      dayOfWeek: 'Monday',
      startTime: '08:00',
      endTime: '08:40',
      subjectId: testData.mathSubjectId,
      teacherId: testData.teacherId,
      slotType: 'Class'
    },
    {
      dayOfWeek: 'Monday',
      startTime: '08:40',
      endTime: '09:20',
      subjectId: testData.englishSubjectId,
      teacherId: testData.teacherId,
      slotType: 'Class'
    },
    {
      dayOfWeek: 'Monday',
      startTime: '10:00',
      endTime: '10:20',
      slotType: 'Break'
    },
    {
      dayOfWeek: 'Tuesday',
      startTime: '08:00',
      endTime: '08:40',
      subjectId: testData.englishSubjectId,
      teacherId: testData.teacherId,
      slotType: 'Class'
    }
  ];

  const req = createMockReq({
    classId: testData.classId,
    sessionId: testData.sessionId,
    termId: testData.termId,
    slots
  });

  const res = createMockRes();

  await createTimetable(req, res);

  if (res.status.mock.calls[0][0] === 201) {
    console.log('✅ Create timetable test passed');
    const responseData = res.json.mock.calls[0][0];
    return responseData.data._id;
  } else {
    console.log('❌ Create timetable test failed');
    console.log('Response:', res.json.mock.calls[0][0]);
    return null;
  }
};

const testGetTimetables = async () => {
  console.log('\n=== Testing Get Timetables ===');
  
  const req = createMockReq({}, {}, {});
  const res = createMockRes();

  await getTimetables(req, res);

  if (res.status.mock.calls[0][0] === 200) {
    console.log('✅ Get timetables test passed');
    const responseData = res.json.mock.calls[0][0];
    console.log(`Found ${responseData.count} timetables`);
    return true;
  } else {
    console.log('❌ Get timetables test failed');
    console.log('Response:', res.json.mock.calls[0][0]);
    return false;
  }
};

const testGetTimetableById = async (timetableId) => {
  console.log('\n=== Testing Get Timetable By ID ===');
  
  if (!timetableId) {
    console.log('❌ No timetable ID provided');
    return false;
  }

  const req = createMockReq({}, { id: timetableId }, {});
  const res = createMockRes();

  await getTimetableById(req, res);

  if (res.status.mock.calls[0][0] === 200) {
    console.log('✅ Get timetable by ID test passed');
    return true;
  } else {
    console.log('❌ Get timetable by ID test failed');
    console.log('Response:', res.json.mock.calls[0][0]);
    return false;
  }
};

const testDeleteTimetable = async (timetableId) => {
  console.log('\n=== Testing Delete Timetable ===');
  
  if (!timetableId) {
    console.log('❌ No timetable ID provided');
    return false;
  }

  const req = createMockReq({}, { id: timetableId }, {});
  const res = createMockRes();

  await deleteTimetable(req, res);

  if (res.status.mock.calls[0][0] === 200) {
    console.log('✅ Delete timetable test passed');
    return true;
  } else {
    console.log('❌ Delete timetable test failed');
    console.log('Response:', res.json.mock.calls[0][0]);
    return false;
  }
};

// Main test runner
const runTests = async () => {
  try {
    await connectDB();
    
    // Clean up any existing test timetables
    await Timetable.deleteMany({});
    
    const testData = await setupTestData();
    console.log('Test data setup completed');

    // Run tests
    const timetableId = await testCreateTimetable(testData);
    await testGetTimetables();
    await testGetTimetableById(timetableId);
    await testDeleteTimetable(timetableId);

    console.log('\n=== All Tests Completed ===');
    
  } catch (error) {
    console.error('Test error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Mock jest functions for testing
global.jest = {
  fn: () => ({
    mockReturnValue: function(value) {
      this.mock = { calls: [] };
      return this;
    },
    mock: { calls: [] }
  })
};

// Run the tests
runTests();