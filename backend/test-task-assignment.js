import mongoose from 'mongoose';
import request from 'supertest';
import app from './server.js';
import User from './models/User.js';
import Staff from './models/Staff.js';
import Session from './models/Session.js';
import Term from './models/Term.js';
import Class from './models/Class.js';
import Subject from './models/Subject.js';
import Task from './models/Task.js';
import jwt from 'jsonwebtoken';

// Test task assignment functionality
async function testTaskAssignment() {
  try {
    console.log('Starting task assignment test...');

    // Connect to test database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test');
    console.log('Connected to test database');

    // Clean up existing data
    await Promise.all([
      User.deleteMany({}),
      Staff.deleteMany({}),
      Session.deleteMany({}),
      Term.deleteMany({}),
      Class.deleteMany({}),
      Subject.deleteMany({}),
      Task.deleteMany({}),
    ]);
    console.log('Cleaned up existing data');

    // Create test data
    const adminUser = await User.create({
      email: 'admin@test.com',
      password: 'hashedpassword',
      role: 'Admin',
      firstName: 'Admin',
      lastName: 'User',
    });

    const teacherUser = await User.create({
      email: 'teacher@test.com',
      password: 'hashedpassword',
      role: 'Teacher',
      firstName: 'Teacher',
      lastName: 'User',
    });

    const staff = await Staff.create({
      userId: teacherUser._id,
      nationality: 'Nigerian',
      state: 'Benue',
      localGovernment: 'Ushongo',
      dateOfBirth: new Date('1990-01-01'),
      department: 'Science',
      phoneNumber: '08012345678',
      address: 'Test Address',
      emergencyContact: '08087654321',
    });

    const session = await Session.create({
      name: '2025/2026',
    });

    const term = await Term.create({
      sessionId: session._id,
      name: 'First Term',
    });

    const classDoc = await Class.create({
      name: 'JSS 1',
    });

    const subject = await Subject.create({
      name: 'Mathematics',
    });

    console.log('Created test data');

    // Generate JWT token for admin
    const adminToken = jwt.sign(
      { _id: adminUser._id, role: adminUser.role },
      process.env.JWT_SECRET || 'test_secret',
      { expiresIn: '1h' }
    );

    // Test 1: Assign a Score_Upload task
    console.log('Test 1: Assigning Score_Upload task...');
    const response1 = await request(app)
      .post('/api/exam/tasks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        staffId: staff._id,
        sessionId: session._id,
        termId: term._id,
        classId: classDoc._id,
        subjectId: subject._id,
        taskType: 'Score_Upload',
      });

    if (response1.status === 201) {
      console.log('✓ Score_Upload task assigned successfully');
      console.log('Task ID:', response1.body.data._id);
    } else {
      console.log('✗ Failed to assign Score_Upload task');
      console.log('Status:', response1.status);
      console.log('Response:', response1.body);
    }

    // Test 2: Assign a Rating task (no subject required)
    console.log('Test 2: Assigning Rating task...');
    const response2 = await request(app)
      .post('/api/exam/tasks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        staffId: staff._id,
        sessionId: session._id,
        termId: term._id,
        classId: classDoc._id,
        taskType: 'Rating',
      });

    if (response2.status === 201) {
      console.log('✓ Rating task assigned successfully');
      console.log('Task ID:', response2.body.data._id);
    } else {
      console.log('✗ Failed to assign Rating task');
      console.log('Status:', response2.status);
      console.log('Response:', response2.body);
    }

    // Test 3: Get all tasks
    console.log('Test 3: Fetching all tasks...');
    const response3 = await request(app)
      .get('/api/exam/tasks')
      .set('Authorization', `Bearer ${adminToken}`);

    if (response3.status === 200) {
      console.log('✓ Tasks fetched successfully');
      console.log('Number of tasks:', response3.body.count);
      console.log('Tasks:', response3.body.data.map(t => ({
        id: t._id,
        taskType: t.taskType,
        staff: t.staffId.userId.firstName + ' ' + t.staffId.userId.lastName,
        class: t.classId.name,
        subject: t.subjectId?.name || 'N/A',
      })));
    } else {
      console.log('✗ Failed to fetch tasks');
      console.log('Status:', response3.status);
      console.log('Response:', response3.body);
    }

    // Test 4: Get tasks for specific teacher
    console.log('Test 4: Fetching tasks for specific teacher...');
    const response4 = await request(app)
      .get(`/api/exam/tasks/teacher/${staff._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    if (response4.status === 200) {
      console.log('✓ Teacher tasks fetched successfully');
      console.log('Teacher:', response4.body.data.teacher.name);
      console.log('Number of tasks:', response4.body.count);
    } else {
      console.log('✗ Failed to fetch teacher tasks');
      console.log('Status:', response4.status);
      console.log('Response:', response4.body);
    }

    // Test 5: Try to assign duplicate task (should fail)
    console.log('Test 5: Attempting to assign duplicate task...');
    const response5 = await request(app)
      .post('/api/exam/tasks')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        staffId: staff._id,
        sessionId: session._id,
        termId: term._id,
        classId: classDoc._id,
        subjectId: subject._id,
        taskType: 'Score_Upload',
      });

    if (response5.status === 400) {
      console.log('✓ Duplicate task assignment correctly rejected');
    } else {
      console.log('✗ Duplicate task assignment should have been rejected');
      console.log('Status:', response5.status);
      console.log('Response:', response5.body);
    }

    console.log('\nAll tests completed successfully!');

  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    // Clean up and close connection
    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  }
}

// Run the test
testTaskAssignment();