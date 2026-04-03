import mongoose from 'mongoose';
import User from './models/User.js';
import Student from './models/Student.js';
import Attendance from './models/Attendance.js';
import Class from './models/Class.js';
import Session from './models/Session.js';
import Term from './models/Term.js';
import { generateToken } from './utils/auth.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test';

async function testAttendanceSystem() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Clean up
    console.log('Cleaning up test data...');
    await User.deleteMany({});
    await Student.deleteMany({});
    await Attendance.deleteMany({});
    await Class.deleteMany({});
    await Session.deleteMany({});
    await Term.deleteMany({});
    console.log('Cleanup complete\n');

    // Create test data
    console.log('Creating test data...');
    
    const classDoc = await Class.create({ name: 'JSS 1' });
    const session = await Session.create({ name: '2025/2026', isActive: true });
    const term = await Term.create({
      sessionId: session._id,
      name: 'First Term',
      isActive: true,
    });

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

    const student1 = await Student.create({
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

    const student2 = await Student.create({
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

    console.log('Test data created\n');

    // Test 1: Create attendance records
    console.log('Test 1: Creating attendance records...');
    const attendance1 = await Attendance.create({
      studentId: student1._id,
      classId: classDoc._id,
      sessionId: session._id,
      termId: term._id,
      daysOpened: 100,
      daysPresent: 95,
    });

    console.log('Attendance 1 created:');
    console.log(`  Days Opened: ${attendance1.daysOpened}`);
    console.log(`  Days Present: ${attendance1.daysPresent}`);
    console.log(`  Days Absent: ${attendance1.daysAbsent} (Expected: 5)`);
    console.log(`  Percentage: ${attendance1.percentage}% (Expected: 95%)`);
    
    if (attendance1.daysAbsent === 5 && attendance1.percentage === 95) {
      console.log('✓ Test 1 PASSED: Days absent and percentage calculated correctly\n');
    } else {
      console.log('✗ Test 1 FAILED: Incorrect calculations\n');
    }

    // Test 2: Different attendance values
    console.log('Test 2: Testing different attendance values...');
    const attendance2 = await Attendance.create({
      studentId: student2._id,
      classId: classDoc._id,
      sessionId: session._id,
      termId: term._id,
      daysOpened: 80,
      daysPresent: 60,
    });

    console.log('Attendance 2 created:');
    console.log(`  Days Opened: ${attendance2.daysOpened}`);
    console.log(`  Days Present: ${attendance2.daysPresent}`);
    console.log(`  Days Absent: ${attendance2.daysAbsent} (Expected: 20)`);
    console.log(`  Percentage: ${attendance2.percentage}% (Expected: 75%)`);
    
    if (attendance2.daysAbsent === 20 && attendance2.percentage === 75) {
      console.log('✓ Test 2 PASSED: Days absent and percentage calculated correctly\n');
    } else {
      console.log('✗ Test 2 FAILED: Incorrect calculations\n');
    }

    // Test 3: Edge case - 0 days opened
    console.log('Test 3: Testing edge case with 0 days opened...');
    await Attendance.deleteMany({ studentId: student1._id });
    const attendance3 = await Attendance.create({
      studentId: student1._id,
      classId: classDoc._id,
      sessionId: session._id,
      termId: term._id,
      daysOpened: 0,
      daysPresent: 0,
    });

    console.log('Attendance 3 created:');
    console.log(`  Days Opened: ${attendance3.daysOpened}`);
    console.log(`  Days Present: ${attendance3.daysPresent}`);
    console.log(`  Days Absent: ${attendance3.daysAbsent} (Expected: 0)`);
    console.log(`  Percentage: ${attendance3.percentage}% (Expected: 0%)`);
    
    if (attendance3.daysAbsent === 0 && attendance3.percentage === 0) {
      console.log('✓ Test 3 PASSED: Edge case handled correctly\n');
    } else {
      console.log('✗ Test 3 FAILED: Edge case not handled correctly\n');
    }

    // Test 4: Update existing attendance
    console.log('Test 4: Testing attendance update...');
    await Attendance.deleteMany({ studentId: student1._id });
    const initialAttendance = await Attendance.create({
      studentId: student1._id,
      classId: classDoc._id,
      sessionId: session._id,
      termId: term._id,
      daysOpened: 100,
      daysPresent: 80,
    });

    console.log('Initial attendance:');
    console.log(`  Days Present: ${initialAttendance.daysPresent}`);
    console.log(`  Days Absent: ${initialAttendance.daysAbsent}`);
    console.log(`  Percentage: ${initialAttendance.percentage}%`);

    // Update
    const updatedAttendance = await Attendance.findOneAndUpdate(
      {
        studentId: student1._id,
        termId: term._id,
        sessionId: session._id,
      },
      {
        daysOpened: 100,
        daysPresent: 95,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    console.log('Updated attendance:');
    console.log(`  Days Present: ${updatedAttendance.daysPresent} (Expected: 95)`);
    console.log(`  Days Absent: ${updatedAttendance.daysAbsent} (Expected: 5)`);
    console.log(`  Percentage: ${updatedAttendance.percentage}% (Expected: 95%)`);

    const attendanceCount = await Attendance.countDocuments({
      studentId: student1._id,
      termId: term._id,
      sessionId: session._id,
    });

    if (updatedAttendance.daysPresent === 95 && 
        updatedAttendance.daysAbsent === 5 && 
        updatedAttendance.percentage === 95 &&
        attendanceCount === 1) {
      console.log('✓ Test 4 PASSED: Attendance updated correctly and no duplicates\n');
    } else {
      console.log('✗ Test 4 FAILED: Update failed or duplicates exist\n');
    }

    // Test 5: Percentage calculation accuracy
    console.log('Test 5: Testing percentage calculation accuracy...');
    const testCases = [
      { daysOpened: 100, daysPresent: 100, expectedPercentage: 100 },
      { daysOpened: 100, daysPresent: 50, expectedPercentage: 50 },
      { daysOpened: 100, daysPresent: 0, expectedPercentage: 0 },
      { daysOpened: 75, daysPresent: 60, expectedPercentage: 80 },
    ];

    let allPassed = true;
    for (const testCase of testCases) {
      await Attendance.deleteMany({ studentId: student1._id });
      const att = await Attendance.create({
        studentId: student1._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        daysOpened: testCase.daysOpened,
        daysPresent: testCase.daysPresent,
      });

      if (att.percentage !== testCase.expectedPercentage) {
        console.log(`  ✗ Failed: ${testCase.daysPresent}/${testCase.daysOpened} = ${att.percentage}% (Expected: ${testCase.expectedPercentage}%)`);
        allPassed = false;
      } else {
        console.log(`  ✓ Passed: ${testCase.daysPresent}/${testCase.daysOpened} = ${att.percentage}%`);
      }
    }

    if (allPassed) {
      console.log('✓ Test 5 PASSED: All percentage calculations correct\n');
    } else {
      console.log('✗ Test 5 FAILED: Some percentage calculations incorrect\n');
    }

    console.log('All tests completed!');

  } catch (error) {
    console.error('Error during testing:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
  }
}

testAttendanceSystem();
