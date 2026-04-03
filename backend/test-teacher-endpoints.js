/**
 * Manual test script for Teacher API endpoints
 * This script tests the basic functionality of teacher endpoints
 */

import mongoose from 'mongoose';
import app from './server.js';
import User from './models/User.js';
import Staff from './models/Staff.js';
import Class from './models/Class.js';
import Subject from './models/Subject.js';
import Session from './models/Session.js';
import Term from './models/Term.js';
import Task from './models/Task.js';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Test data
let testData = {
  teacherUser: null,
  teacherStaff: null,
  testClass: null,
  testSubject: null,
  testSession: null,
  testTerm: null,
  testTask: null,
  authToken: null,
};

async function setupTestData() {
  console.log('Setting up test data...');

  try {
    // Create test teacher user
    testData.teacherUser = await User.create({
      email: 'teacher.test@school.com',
      password: '$2b$10$hashedpassword', // This would be properly hashed in real scenario
      role: 'Teacher',
      firstName: 'Test',
      lastName: 'Teacher',
      photo: 'test-photo.jpg',
    });

    // Create staff record for teacher
    testData.teacherStaff = await Staff.create({
      userId: testData.teacherUser._id,
      nationality: 'Nigerian',
      state: 'Benue',
      localGovernment: 'Ushongo',
      dateOfBirth: new Date('1985-01-01'),
      department: 'Science',
      phoneNumber: '08012345678',
      address: 'Test Address',
      emergencyContact: '08087654321',
      qualification: 'B.Sc Mathematics',
      subjectsTaught: 'Mathematics',
    });

    // Create test class
    testData.testClass = await Class.create({
      name: 'SS 1',
    });

    // Create test subject
    testData.testSubject = await Subject.create({
      name: 'Mathematics',
    });

    // Create test session
    testData.testSession = await Session.create({
      name: '2025/2026',
      isActive: true,
    });

    // Create test term
    testData.testTerm = await Term.create({
      sessionId: testData.testSession._id,
      name: 'First Term',
      isActive: true,
      nurseryFees: 50000,
      primaryFees: 60000,
      jssFees: 70000,
      sssFees: 80000,
      termBeginDate: new Date('2025-09-01'),
      resumptionDate: new Date('2025-09-15'),
    });

    // Create test task
    testData.testTask = await Task.create({
      staffId: testData.teacherStaff._id,
      sessionId: testData.testSession._id,
      termId: testData.testTerm._id,
      classId: testData.testClass._id,
      subjectId: testData.testSubject._id,
      taskType: 'Score_Upload',
    });

    // Generate auth token
    testData.authToken = jwt.sign(
      {
        _id: testData.teacherUser._id,
        role: testData.teacherUser.role,
        firstName: testData.teacherUser.firstName,
        lastName: testData.teacherUser.lastName,
      },
      JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log('Test data setup completed successfully');
  } catch (error) {
    console.error('Error setting up test data:', error);
    throw error;
  }
}

async function testGetAssignedTasks() {
  console.log('\n--- Testing GET /api/teacher/tasks ---');

  try {
    const response = await fetch('http://localhost:5000/api/teacher/tasks', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${testData.authToken}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ GET /api/teacher/tasks - SUCCESS');
      console.log('Response:', JSON.stringify(data, null, 2));
      
      // Verify response structure
      if (data.success && data.data && data.data.tasks && Array.isArray(data.data.tasks)) {
        console.log('✅ Response structure is correct');
        
        if (data.data.tasks.length > 0) {
          console.log('✅ Tasks found for teacher');
        } else {
          console.log('ℹ️ No tasks found for teacher');
        }
      } else {
        console.log('❌ Response structure is incorrect');
      }
    } else {
      console.log('❌ GET /api/teacher/tasks - FAILED');
      console.log('Error:', data);
    }
  } catch (error) {
    console.log('❌ GET /api/teacher/tasks - ERROR');
    console.error('Error:', error.message);
  }
}

async function testGetTimetables() {
  console.log('\n--- Testing GET /api/teacher/timetables ---');

  try {
    const response = await fetch('http://localhost:5000/api/teacher/timetables', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${testData.authToken}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ GET /api/teacher/timetables - SUCCESS');
      console.log('Response:', JSON.stringify(data, null, 2));
    } else {
      console.log('❌ GET /api/teacher/timetables - FAILED');
      console.log('Error:', data);
    }
  } catch (error) {
    console.log('❌ GET /api/teacher/timetables - ERROR');
    console.error('Error:', error.message);
  }
}

async function testGetSchemes() {
  console.log('\n--- Testing GET /api/teacher/schemes ---');

  try {
    const response = await fetch('http://localhost:5000/api/teacher/schemes', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${testData.authToken}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ GET /api/teacher/schemes - SUCCESS');
      console.log('Response:', JSON.stringify(data, null, 2));
    } else {
      console.log('❌ GET /api/teacher/schemes - FAILED');
      console.log('Error:', data);
    }
  } catch (error) {
    console.log('❌ GET /api/teacher/schemes - ERROR');
    console.error('Error:', error.message);
  }
}

async function testGetExamTimetables() {
  console.log('\n--- Testing GET /api/teacher/exam-timetables ---');

  try {
    const response = await fetch('http://localhost:5000/api/teacher/exam-timetables', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${testData.authToken}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ GET /api/teacher/exam-timetables - SUCCESS');
      console.log('Response:', JSON.stringify(data, null, 2));
    } else {
      console.log('❌ GET /api/teacher/exam-timetables - FAILED');
      console.log('Error:', data);
    }
  } catch (error) {
    console.log('❌ GET /api/teacher/exam-timetables - ERROR');
    console.error('Error:', error.message);
  }
}

async function testUnauthorizedAccess() {
  console.log('\n--- Testing Unauthorized Access ---');

  try {
    const response = await fetch('http://localhost:5000/api/teacher/tasks', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    if (response.status === 401) {
      console.log('✅ Unauthorized access properly blocked');
    } else {
      console.log('❌ Unauthorized access not properly blocked');
      console.log('Response:', data);
    }
  } catch (error) {
    console.log('❌ Unauthorized access test - ERROR');
    console.error('Error:', error.message);
  }
}

async function cleanupTestData() {
  console.log('\nCleaning up test data...');

  try {
    // Delete in reverse order of creation to handle dependencies
    if (testData.testTask) await Task.findByIdAndDelete(testData.testTask._id);
    if (testData.testTerm) await Term.findByIdAndDelete(testData.testTerm._id);
    if (testData.testSession) await Session.findByIdAndDelete(testData.testSession._id);
    if (testData.testSubject) await Subject.findByIdAndDelete(testData.testSubject._id);
    if (testData.testClass) await Class.findByIdAndDelete(testData.testClass._id);
    if (testData.teacherStaff) await Staff.findByIdAndDelete(testData.teacherStaff._id);
    if (testData.teacherUser) await User.findByIdAndDelete(testData.teacherUser._id);

    console.log('Test data cleanup completed');
  } catch (error) {
    console.error('Error cleaning up test data:', error);
  }
}

async function runTests() {
  console.log('🚀 Starting Teacher API Tests...\n');

  try {
    // Wait for server to be ready
    await new Promise(resolve => setTimeout(resolve, 2000));

    await setupTestData();
    await testUnauthorizedAccess();
    await testGetAssignedTasks();
    await testGetTimetables();
    await testGetSchemes();
    await testGetExamTimetables();
    
    console.log('\n✅ All Teacher API tests completed!');
  } catch (error) {
    console.error('\n❌ Test execution failed:', error);
  } finally {
    await cleanupTestData();
    process.exit(0);
  }
}

// Start tests
runTests();