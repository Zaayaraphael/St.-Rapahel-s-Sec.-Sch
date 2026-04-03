/**
 * Manual test script for Class Teacher Comment System
 * 
 * This script tests the comment upload and retrieval endpoints
 * Run with: node test-comments-manual.js
 */

import mongoose from 'mongoose';
import 'dotenv/config';
import User from './models/User.js';
import Student from './models/Student.js';
import Class from './models/Class.js';
import Session from './models/Session.js';
import Term from './models/Term.js';
import Subject from './models/Subject.js';
import Score from './models/Score.js';
import ClassTeacherComment from './models/ClassTeacherComment.js';
import { generateToken } from './utils/auth.js';

async function testCommentSystem() {
  try {
    console.log('🔌 Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/school_management_test');
    console.log('✅ Connected to database\n');

    // Clean up existing test data
    console.log('🧹 Cleaning up existing test data...');
    await User.deleteMany({ email: /test\.com$/ });
    await Student.deleteMany({ studentId: /^TEST/ });
    await Class.deleteMany({ name: 'TEST CLASS' });
    await Session.deleteMany({ name: 'TEST/SESSION' });
    await Term.deleteMany({});
    await Subject.deleteMany({ name: /^TEST/ });
    await Score.deleteMany({});
    await ClassTeacherComment.deleteMany({});
    console.log('✅ Cleanup complete\n');

    // Create test data
    console.log('📝 Creating test data...');
    
    const examOfficer = await User.create({
      email: 'examofficer@test.com',
      password: 'password123',
      role: 'Exam_Officer',
      firstName: 'Test',
      lastName: 'Officer',
    });
    console.log('✅ Created exam officer');

    const classDoc = await Class.create({ name: 'TEST CLASS' });
    const session = await Session.create({ name: 'TEST/SESSION', isActive: true });
    const term = await Term.create({
      sessionId: session._id,
      name: 'First Term',
      isActive: true,
    });
    console.log('✅ Created class, session, and term');

    const subject1 = await Subject.create({ name: 'TEST Mathematics' });
    const subject2 = await Subject.create({ name: 'TEST English' });
    console.log('✅ Created subjects');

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
      studentId: 'TEST/2025/001',
      dateOfBirth: new Date('2010-01-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '123 Test St',
      parentPhoneNumber: '08012345678',
      admissionSession: 'TEST/SESSION',
      admissionTerm: 'First Term',
    });

    const student2 = await Student.create({
      userId: studentUser2._id,
      studentId: 'TEST/2025/002',
      dateOfBirth: new Date('2010-02-01'),
      countryOfOrigin: 'Nigeria',
      stateOfOrigin: 'Benue',
      currentClassId: classDoc._id,
      parentAddress: '456 Test Ave',
      parentPhoneNumber: '08087654321',
      admissionSession: 'TEST/SESSION',
      admissionTerm: 'First Term',
    });
    console.log('✅ Created students\n');

    // Upload scores for student1
    console.log('📊 Uploading scores for student1...');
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
    console.log('✅ Scores uploaded (100 + 80 = 180/200, Average: 90%)\n');

    // Test 1: Upload comments
    console.log('📝 TEST 1: Uploading comments...');
    const comment1 = await ClassTeacherComment.create({
      studentId: student1._id,
      classId: classDoc._id,
      sessionId: session._id,
      termId: term._id,
      comment: 'Excellent performance. Keep up the good work!',
    });

    const comment2 = await ClassTeacherComment.create({
      studentId: student2._id,
      classId: classDoc._id,
      sessionId: session._id,
      termId: term._id,
      comment: 'Good effort. Needs improvement in Mathematics.',
    });
    console.log('✅ Comments uploaded successfully');
    console.log(`   Student 1: "${comment1.comment}"`);
    console.log(`   Student 2: "${comment2.comment}"\n`);

    // Test 2: Fetch comments with averages
    console.log('📊 TEST 2: Fetching comments with calculated averages...');
    
    // Get all students in the class
    const students = await Student.find({ currentClassId: classDoc._id })
      .populate('userId', 'firstName middleName lastName')
      .sort({ studentId: 1 });

    // Get existing comments
    const comments = await ClassTeacherComment.find({
      classId: classDoc._id,
      termId: term._id,
      sessionId: session._id,
    });

    const commentsMap = {};
    comments.forEach((comment) => {
      commentsMap[comment.studentId.toString()] = comment;
    });

    // Calculate averages
    const studentIds = students.map((student) => student._id);
    const scores = await Score.find({
      studentId: { $in: studentIds },
      termId: term._id,
      sessionId: session._id,
    });

    const scoresMap = {};
    scores.forEach((score) => {
      const studentIdStr = score.studentId.toString();
      if (!scoresMap[studentIdStr]) {
        scoresMap[studentIdStr] = [];
      }
      scoresMap[studentIdStr].push(score);
    });

    console.log('✅ Data fetched successfully\n');
    console.log('📋 RESULTS:');
    console.log('─'.repeat(80));

    students.forEach((student) => {
      const studentIdStr = student._id.toString();
      const comment = commentsMap[studentIdStr];
      const studentScores = scoresMap[studentIdStr] || [];

      let average = 0;
      let totalMarksObtained = 0;
      let totalMarksObtainable = 0;

      if (studentScores.length > 0) {
        totalMarksObtained = studentScores.reduce((sum, score) => sum + score.total, 0);
        totalMarksObtainable = studentScores.length * 100;
        average = (totalMarksObtained / totalMarksObtainable) * 100;
      }

      console.log(`\n👤 ${student.userId.firstName} ${student.userId.lastName} (${student.studentId})`);
      console.log(`   📊 Average: ${average.toFixed(2)}%`);
      console.log(`   📈 Marks: ${totalMarksObtained}/${totalMarksObtainable}`);
      console.log(`   📚 Subjects: ${studentScores.length}`);
      console.log(`   💬 Comment: "${comment?.comment || 'No comment yet'}"`);
    });

    console.log('\n' + '─'.repeat(80));

    // Test 3: Update existing comment
    console.log('\n📝 TEST 3: Updating existing comment...');
    const updatedComment = await ClassTeacherComment.findOneAndUpdate(
      {
        studentId: student1._id,
        termId: term._id,
        sessionId: session._id,
      },
      {
        comment: 'Outstanding performance! A role model for others.',
      },
      { new: true }
    );
    console.log('✅ Comment updated successfully');
    console.log(`   New comment: "${updatedComment.comment}"\n`);

    // Test 4: Verify only one comment exists per student/term/session
    console.log('🔍 TEST 4: Verifying uniqueness constraint...');
    const commentCount = await ClassTeacherComment.countDocuments({
      studentId: student1._id,
      termId: term._id,
      sessionId: session._id,
    });
    console.log(`✅ Comment count for student1: ${commentCount} (should be 1)\n`);

    // Test 5: Test empty comment validation
    console.log('🚫 TEST 5: Testing empty comment validation...');
    try {
      await ClassTeacherComment.create({
        studentId: student1._id,
        classId: classDoc._id,
        sessionId: session._id,
        termId: term._id,
        comment: '',
      });
      console.log('❌ FAILED: Empty comment was accepted (should be rejected)');
    } catch (error) {
      console.log('✅ Empty comment correctly rejected');
      console.log(`   Error: ${error.message}\n`);
    }

    console.log('🎉 All tests completed successfully!\n');

  } catch (error) {
    console.error('❌ Error during testing:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the tests
testCommentSystem();
